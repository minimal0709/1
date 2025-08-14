const map = document.getElementById('map');
const connections = document.getElementById('connections');
const addBtn = document.getElementById('add-node');

const nodes = [];
let selected = null;
let dragTarget = null;
let offsetX = 0;
let offsetY = 0;

function createNode(text, x, y, parent = null) {
  const el = document.createElement('div');
  el.className = 'node';
  el.textContent = text;
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  map.appendChild(el);

  const line = parent
    ? document.createElementNS('http://www.w3.org/2000/svg', 'line')
    : null;
  if (line) {
    line.setAttribute('stroke', '#000');
    connections.appendChild(line);
  }

  const nodeData = { el, x, y, parent, children: [], line };

  el.addEventListener('mousedown', (e) => startDrag(e, nodeData));
  el.addEventListener('click', (e) => {
    e.stopPropagation();
    selectNode(nodeData);
  });

  if (parent) {
    parent.children.push(nodeData);
    updateLine(nodeData);
  }

  nodes.push(nodeData);
  return nodeData;
}

function selectNode(node) {
  if (selected) selected.el.classList.remove('selected');
  selected = node;
  if (node) node.el.classList.add('selected');
}

function startDrag(e, node) {
  e.preventDefault();
  dragTarget = node;
  offsetX = e.clientX - node.x;
  offsetY = e.clientY - node.y;
  document.addEventListener('mousemove', onDrag);
  document.addEventListener('mouseup', endDrag);
}

function onDrag(e) {
  if (!dragTarget) return;
  dragTarget.x = e.clientX - offsetX;
  dragTarget.y = e.clientY - offsetY;
  dragTarget.el.style.left = dragTarget.x + 'px';
  dragTarget.el.style.top = dragTarget.y + 'px';
  updateConnections(dragTarget);
}

function endDrag() {
  dragTarget = null;
  document.removeEventListener('mousemove', onDrag);
  document.removeEventListener('mouseup', endDrag);
}

function updateLine(node) {
  if (!node.line || !node.parent) return;
  const parent = node.parent;
  node.line.setAttribute('x1', parent.x);
  node.line.setAttribute('y1', parent.y);
  node.line.setAttribute('x2', node.x);
  node.line.setAttribute('y2', node.y);
}

function updateConnections(node) {
  updateLine(node);
  node.children.forEach((child) => updateLine(child));
}

addBtn.addEventListener('click', () => {
  if (!selected) return;
  const text = prompt('Node text:');
  if (text) {
    const child = createNode(text, selected.x + 120, selected.y, selected);
    selectNode(child);
  }
});

map.addEventListener('click', () => selectNode(null));

// initialize root node in the center
window.addEventListener('load', () => {
  const rect = map.getBoundingClientRect();
  const root = createNode('Root', rect.width / 2, rect.height / 2);
  selectNode(root);
});
