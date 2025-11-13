import React, { useState, useEffect } from 'react';
import { uid } from '../utils/id';

/**
 * Sidebar:
 * - show quick controls to add node, add edge
 * - lists nodes and edges with edit/delete
 *
 * Props:
 * - nodes, edges
 * - addNode(node), removeNode(id), updateNode(updatedNode)
 * - addEdge(edge), removeEdge(id)
 * - connectHandler(params)  (for connect via reactflow)
 */
export default function Sidebar({
  nodes,
  edges,
  addNode,
  removeNode,
  updateNode,
  addEdge,
  removeEdge,
  connectHandler
}) {
  // local states for forms
  const [nodeLabel, setNodeLabel] = useState('');
  const [nodeX, setNodeX] = useState(200);
  const [nodeY, setNodeY] = useState(200);

  const [edgeSource, setEdgeSource] = useState('');
  const [edgeTarget, setEdgeTarget] = useState('');
  const [edgeType, setEdgeType] = useState('default');

  // Edit selected node
  const [editingId, setEditingId] = useState(null);
  const [editingLabel, setEditingLabel] = useState('');

  useEffect(() => {
    // ensure source/target selects show current nodes
    if (nodes.length > 0 && !edgeSource) setEdgeSource(nodes[0].id);
    if (nodes.length > 0 && !edgeTarget) setEdgeTarget(nodes[0].id);
  }, [nodes]);

  function handleAddNode(e) {
    e.preventDefault();
    const newNode = {
      id: uid('n_'),
      type: 'default',
      position: { x: Number(nodeX), y: Number(nodeY) },
      data: { label: nodeLabel || 'New Node' }
    };
    addNode(newNode);
    setNodeLabel('');
  }

  function handleAddEdge(e) {
    e.preventDefault();
    if (!edgeSource || !edgeTarget || edgeSource === edgeTarget) {
      alert('Please choose different source and target nodes.');
      return;
    }
    const newEdge = {
      id: uid('e_'),
      source: edgeSource,
      target: edgeTarget,
      type: edgeType === 'smoothstep' ? 'smoothstep' : undefined
    };
    addEdge(newEdge);
  }

  function startEdit(node) {
    setEditingId(node.id);
    setEditingLabel(node.data?.label || '');
  }

  function submitEdit(e) {
    e.preventDefault();
    if (!editingId) return;
    updateNode({ id: editingId, data: { label: editingLabel } });
    setEditingId(null);
    setEditingLabel('');
  }

  return (
    <aside className="sidebar">
      <h2>Diagram Controls</h2>

      <div className="section">
        <h3 style={{ marginBottom: 8 }}>Add Node</h3>
        <form onSubmit={handleAddNode}>
          <div className="input-row">
            <input placeholder="Label" value={nodeLabel} onChange={e => setNodeLabel(e.target.value)} />
          </div>
          <div className="input-row">
            <input type="number" value={nodeX} onChange={e => setNodeX(e.target.value)} />
            <input type="number" value={nodeY} onChange={e => setNodeY(e.target.value)} />
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="button small" type="submit">Add Node</button>
            <button className="button ghost small" type="button" onClick={() => { setNodeLabel(''); setNodeX(200); setNodeY(200); }}>Reset</button>
          </div>
        </form>
      </div>

      <div className="section">
        <h3 style={{ marginBottom: 8 }}>Add Edge</h3>
        <form onSubmit={handleAddEdge}>
          <div className="input-row">
            <select value={edgeSource} onChange={e => setEdgeSource(e.target.value)}>
              {nodes.map(n => <option key={n.id} value={n.id}>{n.data?.label || n.id}</option>)}
            </select>
            <select value={edgeTarget} onChange={e => setEdgeTarget(e.target.value)}>
              {nodes.map(n => <option key={n.id} value={n.id}>{n.data?.label || n.id}</option>)}
            </select>
          </div>
          <div className="input-row">
            <select value={edgeType} onChange={e => setEdgeType(e.target.value)}>
              <option value="default">Default</option>
              <option value="smoothstep">Smoothstep</option>
            </select>
            <button className="button small" type="submit">Add Edge</button>
          </div>
          <small style={{ color: '#666' }}>You can also draw edges by dragging from node handles in the canvas.</small>
        </form>
      </div>

      <div className="section">
        <h3>Nodes ({nodes.length})</h3>
        <div className="list">
          {nodes.map(n => (
            <div className="list-item" key={n.id}>
              <div>
                <div style={{ fontWeight: 600 }}>{n.data?.label || '(no label)'}</div>
                <div className="meta">id: {n.id} • pos: {Math.round(n.position?.x || 0)}, {Math.round(n.position?.y || 0)}</div>
              </div>
              <div className="actions">
                <button className="button ghost small" onClick={() => startEdit(n)}>Edit</button>
                <button className="button small" onClick={() => {
                  if (window.confirm(`Delete node ${n.id}? This will also remove connected edges.`)) removeNode(n.id);
                }}>Delete</button>
              </div>
            </div>
          ))}
        </div>

        {editingId && (
          <form onSubmit={submitEdit} style={{ marginTop: 8 }}>
            <h4>Edit node</h4>
            <input value={editingLabel} onChange={e => setEditingLabel(e.target.value)} />
            <div style={{ marginTop: 8 }}>
              <button className="button small" type="submit">Save</button>
              <button className="button ghost small" type="button" onClick={() => setEditingId(null)}>Cancel</button>
            </div>
          </form>
        )}
      </div>

      <div className="section">
        <h3>Edges ({edges.length})</h3>
        <div className="list">
          {edges.map(edge => (
            <div className="list-item" key={edge.id}>
              <div>
                <div style={{ fontWeight: 600 }}>{edge.id}</div>
                <div className="meta">{edge.source} → {edge.target} {edge.type ? `• ${edge.type}` : ''}</div>
              </div>
              <div className="actions">
                <button className="button small" onClick={() => {
                  if (window.confirm(`Delete edge ${edge.id}?`)) removeEdge(edge.id);
                }}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ fontSize: 12, color: '#666', marginTop: 8 }}>
        <div style={{ marginBottom: 6 }}>Tips:</div>
        <ul style={{ margin: 0, paddingLeft: 16 }}>
          <li>Drag nodes to reposition them.</li>
          <li>Drag from a node handle to create a connection (edge).</li>
          <li>Use the add forms to create nodes/edges from metadata.</li>
        </ul>
      </div>
    </aside>
  );
}
