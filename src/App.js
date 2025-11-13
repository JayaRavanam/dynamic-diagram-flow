import React, { useEffect } from 'react';
import Diagram from './components/Diagram';
import Sidebar from './components/Sidebar';
import metadata from './metadata.json';
import { uid } from './utils/id';
import {
  useNodesState,
  useEdgesState,
  addEdge
} from 'reactflow';

/**
 * App.js
 * - Loads initial metadata
 * - Provides handlers for node/edge add/remove/edit
 * - Persists to localStorage
 */

const STORAGE_KEY = 'dynamic-diagram-flow:v1';

function App() {
  // initialize from localStorage or metadata
  const saved = (() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
      return null;
    } catch (err) {
      return null;
    }
  })();

  const initialNodes = saved?.nodes ?? metadata.nodes;
  const initialEdges = saved?.edges ?? metadata.edges;

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Persist whenever nodes or edges change
  useEffect(() => {
    const payload = JSON.stringify({ nodes, edges });
    localStorage.setItem(STORAGE_KEY, payload);
  }, [nodes, edges]);

  // add node
  function addNode(newNode) {
    setNodes((nds) => nds.concat(newNode));
  }

  // remove node and connected edges
  function removeNode(nodeId) {
    setNodes((nds) => nds.filter(n => n.id !== nodeId));
    setEdges((eds) => eds.filter(e => e.source !== nodeId && e.target !== nodeId));
  }

  // update node (partial update: merges data & position if included)
  function updateNode(updated) {
    setNodes((nds) => nds.map(n => {
      if (n.id !== updated.id) return n;
      // merge data and position if provided
      return {
        ...n,
        ...('position' in updated ? { position: { ...n.position, ...updated.position } } : {}),
        data: { ...(n.data || {}), ...(updated.data || {}) }
      };
    }));
  }

  // add edge
  function addEdgeFromUI(edge) {
    // ensure id
    const withId = { ...edge, id: edge.id ?? uid('e_') };
    setEdges((eds) => eds.concat(withId));
  }

  // remove edge
  function removeEdge(edgeId) {
    setEdges((eds) => eds.filter(e => e.id !== edgeId));
  }

  // onConnect from ReactFlow (dragging)
  function handleConnect(params) {
    setEdges((eds) => addEdge({ ...params, id: uid('e_') }, eds));
  }

  return (
    <div className="app">
      <Sidebar
        nodes={nodes}
        edges={edges}
        addNode={addNode}
        removeNode={removeNode}
        updateNode={updateNode}
        addEdge={addEdgeFromUI}
        removeEdge={removeEdge}
        connectHandler={handleConnect}
      />
      <main className="canvas">
        <Diagram
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={handleConnect}
        />
      </main>
    </div>
  );
}

export default App;
