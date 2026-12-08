import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import mongoose from "mongoose";
import User from "../models/User.js";
import Task from "../models/Task.js";
import TaskRequest from "../models/TaskRequest.js";
import { deleteMember } from "../controllers/adminController.js";

const originalMethods = [];

const mockMethod = (target, method, implementation) => {
    originalMethods.push([target, method, target[method]]);
    target[method] = implementation;
};

afterEach(() => {
    for (const [target, method, implementation] of originalMethods.splice(0)) {
        target[method] = implementation;
    }
});

const createResponse = () => ({
    statusCode: null,
    body: null,
    status(code) {
        this.statusCode = code;
        return this;
    },
    json(body) {
        this.body = body;
        return this;
    },
});

test("deletes a member and cleans up their task references and requests", async () => {
    const memberId = new mongoose.Types.ObjectId();
    const adminId = new mongoose.Types.ObjectId();
    const member = { _id: memberId, role: "employee" };
    const taskUpdates = [];
    let deletedRequests;
    let deletedUser;

    mockMethod(User, "findById", async () => member);
    mockMethod(User, "findByIdAndDelete", async (id) => {
        deletedUser = id;
    });
    mockMethod(Task, "updateMany", async (...args) => {
        taskUpdates.push(args);
    });
    mockMethod(TaskRequest, "deleteMany", async (filter) => {
        deletedRequests = filter;
    });

    const response = createResponse();
    await deleteMember({ params: { id: memberId.toString() }, user: { _id: adminId } }, response);

    assert.equal(response.statusCode, 200);
    assert.deepEqual(taskUpdates, [
        [
            { assignedTo: memberId, status: { $ne: "completed" } },
            { $set: { assignedTo: null, status: "pending" } },
        ],
        [
            { assignedTo: memberId, status: "completed" },
            { $set: { assignedTo: null } },
        ],
        [{ createdBy: memberId }, { $set: { createdBy: null } }],
    ]);
    assert.deepEqual(deletedRequests, { user: memberId });
    assert.equal(deletedUser, memberId);
});

test("does not allow deleting the last administrator", async () => {
    const memberId = new mongoose.Types.ObjectId();
    const adminId = new mongoose.Types.ObjectId();
    mockMethod(User, "findById", async () => ({ _id: memberId, role: "admin" }));
    mockMethod(User, "countDocuments", async () => 1);
    mockMethod(Task, "updateMany", async () => {
        assert.fail("Tasks should not be changed when deletion is rejected");
    });

    const response = createResponse();
    await deleteMember({ params: { id: memberId.toString() }, user: { _id: adminId } }, response);

    assert.equal(response.statusCode, 409);
    assert.equal(response.body.message, "The last administrator account cannot be deleted");
});

test("does not allow an administrator to delete their own account through member management", async () => {
    const adminId = new mongoose.Types.ObjectId();
    mockMethod(User, "findById", async () => ({ _id: adminId, role: "admin" }));
    mockMethod(Task, "updateMany", async () => {
        assert.fail("Tasks should not be changed when deletion is rejected");
    });

    const response = createResponse();
    await deleteMember({ params: { id: adminId.toString() }, user: { _id: adminId } }, response);

    assert.equal(response.statusCode, 400);
    assert.equal(response.body.message, "You cannot delete your own account from member management");
});
