(() => {
  const STORAGE_KEY = 'todo-app-data';

  const input = document.getElementById('todoInput');
  const addBtn = document.getElementById('addBtn');
  const list = document.getElementById('todoList');
  const counter = document.getElementById('counter');
  const footer = document.getElementById('footer');
  const clearBtn = document.getElementById('clearCompleted');
  const filterBtns = document.querySelectorAll('.filter-btn');

  let todos = loadTodos();
  let currentFilter = 'all';

  function loadTodos() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function createId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function addTodo(text) {
    const trimmed = text.trim();
    if (!trimmed) return;

    todos.push({ id: createId(), text: trimmed, completed: false });
    saveTodos();
    input.value = '';
    render();
  }

  function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
      todo.completed = !todo.completed;
      saveTodos();
      render();
    }
  }

  function deleteTodo(id) {
    const el = list.querySelector(`[data-id="${id}"]`);
    if (el) {
      el.classList.add('removing');
      el.addEventListener('animationend', () => {
        todos = todos.filter(t => t.id !== id);
        saveTodos();
        render();
      });
    }
  }

  function clearCompleted() {
    const completedEls = list.querySelectorAll('.todo-item.completed');
    if (completedEls.length === 0) return;

    completedEls.forEach(el => el.classList.add('removing'));

    setTimeout(() => {
      todos = todos.filter(t => !t.completed);
      saveTodos();
      render();
    }, 300);
  }

  function getFilteredTodos() {
    switch (currentFilter) {
      case 'active':    return todos.filter(t => !t.completed);
      case 'completed': return todos.filter(t => t.completed);
      default:          return todos;
    }
  }

  function render() {
    const filtered = getFilteredTodos();
    const activeCount = todos.filter(t => !t.completed).length;

    footer.classList.toggle('hidden', todos.length === 0);
    counter.textContent = `${activeCount} 项待办`;

    if (filtered.length === 0) {
      list.innerHTML = emptyStateHTML();
      return;
    }

    list.innerHTML = filtered.map(todo => `
      <li class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
        <div class="checkbox" role="checkbox" aria-checked="${todo.completed}" tabindex="0">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
               stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </div>
        <span class="todo-text">${escapeHTML(todo.text)}</span>
        <button class="delete-btn" aria-label="删除任务">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
               stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </li>
    `).join('');
  }

  function emptyStateHTML() {
    const messages = {
      all:       '还没有任何任务，开始添加吧',
      active:    '没有待办任务，干得漂亮',
      completed: '还没有已完成的任务'
    };
    return `
      <div class="empty-state">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
          <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/>
          <rect x="9" y="3" width="6" height="4" rx="1"/>
        </svg>
        <p>${messages[currentFilter]}</p>
      </div>
    `;
  }

  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ---- Event Listeners ----

  addBtn.addEventListener('click', () => addTodo(input.value));

  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') addTodo(input.value);
  });

  list.addEventListener('click', e => {
    const item = e.target.closest('.todo-item');
    if (!item) return;
    const id = item.dataset.id;

    if (e.target.closest('.delete-btn')) {
      deleteTodo(id);
    } else if (e.target.closest('.checkbox')) {
      toggleTodo(id);
    }
  });

  list.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      const checkbox = e.target.closest('.checkbox');
      if (checkbox) {
        e.preventDefault();
        const item = checkbox.closest('.todo-item');
        if (item) toggleTodo(item.dataset.id);
      }
    }
  });

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      render();
    });
  });

  clearBtn.addEventListener('click', clearCompleted);

  // ---- Init ----
  render();
  input.focus();
})();
