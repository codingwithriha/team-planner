import TaskCard from "./TaskCard";
import type { Role, Status, Task } from "@/types/task";

interface Props {
  tasks: Task[]; role: Role; disabled: boolean;
  onStatus: (id: string, status: Status) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

export default function TaskList({ tasks, ...rest }: Props) {
  return (
    <ul className="space-y-3">
      {tasks.map((task) => <TaskCard key={task.id} task={task} {...rest} />)}
    </ul>
  );
}
