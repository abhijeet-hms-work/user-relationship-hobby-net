import React, { useMemo, useCallback, useEffect, useState } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  Connection,
  useNodesState,
  useEdgesState,
  applyEdgeChanges,
  Node,
  Edge as RFEdge,
} from "reactflow";
import "reactflow";
import "reactflow/dist/style.css";
import { useApp } from "../context/AppContext";

const HighScoreNode = ({
  data,
}: {
  data: {
    username: string;
    age: number;
    hobbies: string[];
    score?: number;
    onDrop?: (event: React.DragEvent) => void;
    onDragOver?: (event: React.DragEvent) => void;
  };
}) => {
  const score = data.score || 0;
  const intensity = Math.min(score / 10, 1);
  const size = Math.max(80, 60 + score * 2);
  const color = `rgba(0, 255, 0, ${intensity})`;
  return (
    <div
      onDrop={data.onDrop}
      onDragOver={data.onDragOver}
      style={{
        padding: 10,
        border: `3px solid ${color}`,
        borderRadius: 8,
        background: `rgba(255, 255, 255, 0.9)`,
        width: size,
        height: size,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        fontSize: "12px",
        textAlign: "center",
        boxSizing: "border-box",
        pointerEvents: "all",
      }}
    >
      <strong>{data.username}</strong>
      <br />
      Age: {data.age}
      <br />
      Score: {score}
    </div>
  );
};

const LowScoreNode = ({
  data,
}: {
  data: {
    username: string;
    age: number;
    hobbies: string[];
    score?: number;
    onDrop?: (event: React.DragEvent) => void;
    onDragOver?: (event: React.DragEvent) => void;
  };
}) => {
  const score = data.score || 0;
  const intensity = Math.min(score / 10, 1);
  const size = Math.max(50, 30 + score * 2);
  const color = `rgba(255, 0, 0, ${intensity})`;
  return (
    <div
      onDrop={data.onDrop}
      onDragOver={data.onDragOver}
      style={{
        padding: 10,
        border: `3px solid ${color}`,
        borderRadius: 8,
        background: `rgba(255, 255, 255, 0.9)`,
        width: size,
        height: size,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        fontSize: "12px",
        textAlign: "center",
        boxSizing: "border-box",
        pointerEvents: "all",
      }}
    >
      <strong>{data.username}</strong>
      <br />
      Age: {data.age}
      <br />
      Score: {score}
    </div>
  );
};

const nodeTypes = {
  highScore: HighScoreNode,
  lowScore: LowScoreNode,
};

const layoutNodes = (nodes: Node[]) => {
  const spacing = 150; // Space between nodes
  const cols = Math.ceil(Math.sqrt(nodes.length));
  return nodes.map((node, index) => {
    const row = Math.floor(index / cols);
    const col = index % cols;
    return {
      ...node,
      position: {
        x: col * spacing,
        y: row * spacing,
      },
    };
  });
};

export default function GraphView() {
  const { graph, users, linkUsers, unlinkUsers, updateUser } = useApp();
  const [nodes, setNodes, onNodesChange] = useNodesState(graph.nodes as Node[]);
  const [edges, setEdges] = useState<RFEdge[]>(
    graph.edges.map((e) => ({
      ...e,
      id: `${e.source}-${e.target}`,
      type: "default",
      style: { stroke: "#007bff", strokeWidth: 3 },
    })) as RFEdge[]
  );
  const { undo, redo, canUndo, canRedo } = useApp();

  const onConnect = useCallback(
    (params: Connection) => {
      if (params.source && params.target) {
        linkUsers(params.source, params.target);
      }
    },
    [linkUsers]
  );

  const onEdgeDelete = useCallback(
    (edgesToDelete: RFEdge[]) => {
      edgesToDelete.forEach((edge) => {
        if (edge.source && edge.target) {
          unlinkUsers(edge.source, edge.target);
        }
      });
    },
    [unlinkUsers]
  );

  const onNodeDragStop = useCallback(
    (event: React.MouseEvent, node: Node) => {
      // Check if dragging over another node
      const targetNode = nodes.find(
        (n) =>
          n.id !== node.id &&
          Math.abs(n.position.x - node.position.x) < 50 &&
          Math.abs(n.position.y - node.position.y) < 50
      );
      if (targetNode) {
        linkUsers(node.id, targetNode.id);
      }
    },
    [nodes, linkUsers]
  );

  const onDrop = useCallback(
    (event: React.DragEvent, nodeId: string) => {
      event.preventDefault();
      const hobby = event.dataTransfer.getData("text/plain");
      const user = users.find((u) => u.id === nodeId);
      if (user && !user.hobbies.includes(hobby)) {
        updateUser(nodeId, { hobbies: [...user.hobbies, hobby] });
      }
    },
    [users, updateUser]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
  }, []);

  const updatedNodes = useMemo(() => {
    return nodes.map((node) => {
      const user = users.find((u) => u.id === node.id);
      const score = user?.popularityScore || 0;
      return {
        ...node,
        type: score > 5 ? "highScore" : "lowScore",
        data: {
          ...node.data,
          score,
          onDrop: (event: React.DragEvent) => onDrop(event, node.id),
          onDragOver,
        },
      } as Node;
    });
  }, [nodes, users, onDrop, onDragOver]);

  useEffect(() => {
    const laidOutNodes = layoutNodes(graph.nodes as Node[]);
    setNodes(laidOutNodes);
    const newEdges = graph.edges.map((e) => ({
      ...e,
      id: `${e.source}-${e.target}`,
      type: "default",
      style: { stroke: "#007bff", strokeWidth: 3 },
    })) as RFEdge[];
    setEdges(newEdges);
  }, [graph, setNodes]);

  return (
    <div style={{ flex: 1, position: "relative" }}>
      <ReactFlow
        nodes={updatedNodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onConnect={onConnect}
        onNodeDragStop={onNodeDragStop}
        onEdgesDelete={onEdgeDelete}
        nodeTypes={nodeTypes}
        deleteKeyCode="Delete"
        fitView
      >
        <Background />
        <Controls />
        <MiniMap />
        <div style={{ position: "absolute", top: 10, right: 10, zIndex: 1000 }}>
          <button onClick={undo} disabled={!canUndo} style={{ marginRight: 5 }}>
            Undo
          </button>
          <button onClick={redo} disabled={!canRedo}>
            Redo
          </button>
        </div>
      </ReactFlow>
    </div>
  );
}
