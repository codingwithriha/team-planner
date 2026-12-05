"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { effectiveRole } from "@/lib/permissions";
import { LimitError, taskApi } from "@/services/taskApi";
import type { Role, Space, Task, TaskInput } from "@/types/task";

export interface ActionError {
  message: string;
  retry: () => void;
}
type LoadState = "loading" | "ready" | "error";
const messageOf = (e: unknown): string => (e instanceof Error ? e.message : "Something went wrong.");

export function useTasks(space: Space, role: Role) {
  const effective = effectiveRole(space, role);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [loadError, setLoadError] = useState("");
  const [pending, setPending] = useState(false);
  const [actionError, setActionError] = useState<ActionError | null>(null);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const busy = useRef(false);
  const spaceRef = useRef(space);
  const loadSeq = useRef(0);

  const load = useCallback(async () => {
    const seq = ++loadSeq.current;
    setLoadState("loading");
    setLoadError("");
    try {
      const result = await taskApi.list(space);
      if (seq !== loadSeq.current) return; // a newer request superseded this one
      setTasks(result);
      setLoadState("ready");
    } catch (e) {
      if (seq !== loadSeq.current) return;
      setLoadError(messageOf(e));
      setLoadState("error");
    }
  }, [space]);

  useEffect(() => {
    spaceRef.current = space;
    setTasks([]);
    setActionError(null);
    void load();
  }, [space, load]);

  /** Runs one mutation; ignores calls while another is in flight; retry replays the same operation. */
  const mutate = useCallback(async (op: () => Promise<Task[]>, onDone?: () => void): Promise<void> => {
    if (busy.current) return;
    busy.current = true;
    const startedIn = spaceRef.current;
    setPending(true);
    setActionError(null);
    try {
      const next = await op();
      if (spaceRef.current === startedIn) setTasks(next);
      onDone?.();
    } catch (e) {
      if (e instanceof LimitError) setUpgradeOpen(true);
      else setActionError({ message: messageOf(e), retry: () => void mutate(op, onDone) });
    } finally {
      busy.current = false;
      setPending(false);
    }
  }, []);

  const create = (input: TaskInput, onDone?: () => void) =>
    mutate(() => taskApi.create(space, effective, input), onDone);
  const update = (id: string, patch: Partial<TaskInput>, onDone?: () => void) =>
    mutate(() => taskApi.update(space, effective, id, patch), onDone);
  const remove = (id: string, onDone?: () => void) =>
    mutate(() => taskApi.remove(space, effective, id), onDone);

  return {
    tasks, loadState, loadError, reload: load, pending, actionError,
    dismissError: () => setActionError(null),
    upgradeOpen, setUpgradeOpen, effective, create, update, remove,
  };
}
