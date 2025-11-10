import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
} from "react";
import * as api from "../api";

type Action = {
  do: () => void;
  undo: () => void;
};

interface User {
  id: string;
  username: string;
  age: number;
  hobbies: string[];
  friends: string[];
  popularityScore?: number;
}

interface Node {
  id: string;
  position: { x: number; y: number };
  data: { username: string; age: number; hobbies: string[] };
}

interface Edge {
  source: string;
  target: string;
}

interface AppContextType {
  users: User[];
  graph: { nodes: Node[]; edges: Edge[] };
  loading: boolean;
  error: string | null;
  showSpinner: boolean;
  refreshUsers: () => Promise<void>;
  refreshGraph: () => Promise<void>;
  createUser: (data: {
    username: string;
    age: number;
    hobbies: string[];
  }) => Promise<void>;
  updateUser: (
    id: string,
    data: Partial<{ username: string; age: number; hobbies: string[] }>
  ) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
  linkUsers: (id: string, friendId: string) => Promise<void>;
  unlinkUsers: (id: string, friendId: string) => Promise<void>;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

const AppCtx = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<User[]>([]);
  const [graph, setGraph] = useState<{ nodes: Node[]; edges: Edge[] }>({
    nodes: [],
    edges: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<Action[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const showSpinner = loading;

  const executeAction = useCallback(
    (action: Action) => {
      action.do();
      setHistory((prev) => {
        const newHistory = prev.slice(0, historyIndex + 1);
        newHistory.push(action);
        setHistoryIndex(newHistory.length - 1);
        return newHistory;
      });
    },
    [historyIndex]
  );

  const undo = useCallback(() => {
    if (historyIndex >= 0) {
      const action = history[historyIndex];
      action.undo();
      setHistoryIndex(historyIndex - 1);
    }
  }, [history, historyIndex]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const action = history[historyIndex + 1];
      action.do();
      setHistoryIndex(historyIndex + 1);
    }
  }, [history, historyIndex]);

  const canUndo = historyIndex >= 0;
  const canRedo = historyIndex < history.length - 1;

  const refreshUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getUsers();
      setUsers(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshGraph = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getGraph();
      setGraph({ nodes: data.nodes, edges: data.edges });
      setUsers(data.users);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const createUser = useCallback(
    async (data: { username: string; age: number; hobbies: string[] }) => {
      setError(null);
      try {
        const oldUsers = [...users];
        const oldGraph = { ...graph };
        await api.createUser(data);
        await refreshGraph();
        executeAction({
          do: () => {},
          undo: () => {
            setUsers(JSON.parse(JSON.stringify(oldUsers)));
            setGraph(JSON.parse(JSON.stringify(oldGraph)));
          },
        });
      } catch (e: any) {
        setError(e.message);
        throw e;
      }
    },
    [refreshGraph, users, graph, executeAction]
  );

  const updateUser = useCallback(
    async (
      id: string,
      data: Partial<{ username: string; age: number; hobbies: string[] }>
    ) => {
      setError(null);
      try {
        const oldUsers = [...users];
        const oldGraph = { ...graph };
        await api.updateUser(id, data);
        await refreshGraph();
        executeAction({
          do: () => {},
          undo: () => {
            setUsers(JSON.parse(JSON.stringify(oldUsers)));
            setGraph(JSON.parse(JSON.stringify(oldGraph)));
          },
        });
      } catch (e: any) {
        setError(e.message);
        throw e;
      }
    },
    [refreshGraph, users, graph, executeAction]
  );

  const deleteUser = useCallback(
    async (id: string) => {
      setError(null);
      try {
        const oldUsers = [...users];
        const oldGraph = { ...graph };
        await api.deleteUser(id);
        await refreshGraph();
        executeAction({
          do: () => {},
          undo: () => {
            setUsers(JSON.parse(JSON.stringify(oldUsers)));
            setGraph(JSON.parse(JSON.stringify(oldGraph)));
          },
        });
      } catch (e: any) {
        setError(e.message);
        throw e;
      }
    },
    [refreshGraph, users, graph, executeAction]
  );

  const linkUsers = useCallback(
    async (id: string, friendId: string) => {
      setError(null);
      try {
        const oldUsers = [...users];
        const oldGraph = { ...graph };
        await api.linkUser(id, friendId);
        await refreshGraph();
        executeAction({
          do: () => {},
          undo: () => {
            setUsers(JSON.parse(JSON.stringify(oldUsers)));
            setGraph(JSON.parse(JSON.stringify(oldGraph)));
          },
        });
      } catch (e: any) {
        setError(e.message);
        throw e;
      }
    },
    [refreshGraph, users, graph, executeAction]
  );

  const unlinkUsers = useCallback(
    async (id: string, friendId: string) => {
      setError(null);
      try {
        const oldUsers = [...users];
        const oldGraph = { ...graph };
        await api.unlinkUser(id, friendId);
        await refreshGraph();
        executeAction({
          do: () => {},
          undo: () => {
            setUsers(JSON.parse(JSON.stringify(oldUsers)));
            setGraph(JSON.parse(JSON.stringify(oldGraph)));
          },
        });
      } catch (e: any) {
        setError(e.message);
        throw e;
      }
    },
    [refreshGraph, users, graph, executeAction]
  );

  useEffect(() => {
    refreshGraph();
  }, [refreshGraph]);

  return (
    <AppCtx.Provider
      value={{
        users,
        graph,
        loading,
        error,
        showSpinner,
        refreshUsers,
        refreshGraph,
        createUser,
        updateUser,
        deleteUser,
        linkUsers,
        unlinkUsers,
        undo,
        redo,
        canUndo,
        canRedo,
      }}
    >
      {children}
    </AppCtx.Provider>
  );
}

export function useApp() {
  return useContext(AppCtx)!;
}
