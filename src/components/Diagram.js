import React from 'react';
import ReactFlow, {
  ReactFlowProvider,
  addEdge
} from 'reactflow';
import 'reactflow/dist/style.css';

/**
 * Diagram component
 * Props:
 * - nodes, edges
 * - onNodesChange, onEdgesChange
 * - onConnect
 */
export default function Diagram({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onConnect,
  fitView = true
}) {
  return (
    <div className="reactflow-wrapper" style={{ height: '100%', width: '100%' }}>
      <ReactFlowProvider>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          fitView={fitView}
          attributionPosition="bottom-left"
        />
      </ReactFlowProvider>
    </div>
  );
}
