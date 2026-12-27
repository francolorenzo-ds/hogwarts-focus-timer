// Adding tasks. The list itself is drawn in interface.js.
'use strict';

function addTask(text) {
  const t = { id: Date.now() + '-' + Math.random().toString(36).slice(2, 7), text, n: 0, done: false };
  S.tasks.push(t);
  if (!S.cur) S.cur = t.id;
  save();
  render();
}

$('newTask').value = S.draft;
$('newTask').oninput = () => {
  S.draft = $('newTask').value;
  save();
};
$('add').onsubmit = (e) => {
  e.preventDefault();
  const text = $('newTask').value.trim();
  if (!text) return;
  $('newTask').value = S.draft = '';
  addTask(text);
};
