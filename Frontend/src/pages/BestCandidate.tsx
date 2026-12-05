import toast from "react-hot-toast";
import { assignTask } from "../features/allocation/services/allocationService";
import { useState } from "react";
import type { AllocationRecommendation, CandidateRecommendation } from "../features/allocation/types";

type Props = {
    data: AllocationRecommendation & { candidate: CandidateRecommendation },
    taskId: string,
    onClose: () => void,
    onAssigned?: (updatedTask?: unknown) => void;
}

const BestCandidate: React.FC<Props> = ({ data, taskId, onClose, onAssigned }) => {
    const [assigning, setAssigning] = useState(false)

    const handleAssign = async () => {
        if (assigning) return;
        setAssigning(true)
        try {
            const res = await assignTask(taskId, data.candidate._id);
            if (onAssigned) onAssigned(res);
            toast.success("Task assigned successfully");
            onClose();
        } catch {
            toast.error("Failed to assign task");
        } finally {
            setAssigning(false);
        }
    }

    return (
        <div className="p-4">
            <h1 className="mb-4 text-2xl font-semibold text-neutral-900 dark:text-white">Recommended candidate</h1>
            <section className="mb-6 rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
                <h2 className="mb-2 font-semibold">Candidate details</h2>
                <p>Name: {data.candidate.name}</p>
                <p>Skills: {data.candidate.skills?.join(", ")}</p>
                <p>Score: {data.score}</p>
                <p>Reason: {data.reason}</p>
            </section>
            <section>
                <button onClick={handleAssign} disabled={assigning} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
                    {assigning ? "Assigning..." : "Assign Task"}
                </button>
            </section>
        </div>
    )
}

export default BestCandidate
