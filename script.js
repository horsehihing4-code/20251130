// DOM 요소 변수
let todoInput, addBtn, todoList, currentDate, todoCount, filterBtns;

// 현재 필터 상태
let currentFilter = 'all';

// DOM 요소 초기화
function initDOM() {
    todoInput = document.getElementById('todoInput');
    addBtn = document.getElementById('addBtn');
    todoList = document.getElementById('todoList');
    currentDate = document.getElementById('currentDate');
    todoCount = document.getElementById('todoCount');
    filterBtns = document.querySelectorAll('.filter-btn');
}

// 오늘 날짜 표시
function updateDate() {
    if (!currentDate) return;
    const today = new Date();
    const options = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric', 
        weekday: 'long' 
    };
    currentDate.textContent = today.toLocaleDateString('ko-KR', options);
}

// 로컬 스토리지에서 할일 불러오기
function loadTodos() {
    try {
        const stored = localStorage.getItem('todos');
        if (stored) {
            return JSON.parse(stored);
        }
    } catch (error) {
        console.warn('로컬 스토리지에서 데이터를 불러올 수 없습니다:', error);
    }
    return [];
}

// 로컬 스토리지에 할일 저장하기
function saveTodos(todos) {
    try {
        localStorage.setItem('todos', JSON.stringify(todos));
    } catch (error) {
        console.error('로컬 스토리지에 데이터를 저장할 수 없습니다:', error);
        alert('데이터 저장에 실패했습니다. 브라우저 설정을 확인해주세요.');
    }
}

// 할일 목록 렌더링
function renderTodos() {
    if (!todoList) return;
    
    const todos = loadTodos();
    const filteredTodos = filterTodos(todos);
    
    todoList.innerHTML = '';
    
    if (filteredTodos.length === 0) {
        todoList.innerHTML = `
            <div class="empty-state">
                <p>${currentFilter === 'all' ? '할일이 없습니다. 새로운 할일을 추가해보세요!' : 
                   currentFilter === 'active' ? '진행중인 할일이 없습니다.' : 
                   '완료된 할일이 없습니다.'}</p>
            </div>
        `;
    } else {
        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            li.innerHTML = `
                <input 
                    type="checkbox" 
                    class="todo-checkbox" 
                    ${todo.completed ? 'checked' : ''}
                    data-id="${todo.id}"
                >
                <span class="todo-text">${escapeHtml(todo.text)}</span>
                <button class="delete-btn" data-id="${todo.id}">삭제</button>
            `;
            todoList.appendChild(li);
        });
    }
    
    // 이벤트 리스너 추가
    document.querySelectorAll('.todo-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', toggleTodo);
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', deleteTodo);
    });
    
    updateStats();
}

// 할일 필터링
function filterTodos(todos) {
    switch(currentFilter) {
        case 'active':
            return todos.filter(todo => !todo.completed);
        case 'completed':
            return todos.filter(todo => todo.completed);
        default:
            return todos;
    }
}

// 통계 업데이트
function updateStats() {
    if (!todoCount) return;
    
    const todos = loadTodos();
    const activeCount = todos.filter(todo => !todo.completed).length;
    const totalCount = todos.length;
    
    if (totalCount === 0) {
        todoCount.textContent = '할일이 없습니다';
    } else {
        todoCount.textContent = `총 ${totalCount}개 중 ${activeCount}개 남음`;
    }
}

// 할일 추가
function addTodo() {
    if (!todoInput) return;
    
    const text = todoInput.value.trim();
    
    if (text === '') {
        alert('할일을 입력해주세요!');
        return;
    }
    
    const todos = loadTodos();
    const newTodo = {
        id: Date.now(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    todos.push(newTodo);
    saveTodos(todos);
    
    todoInput.value = '';
    renderTodos();
}

// 할일 완료 토글
function toggleTodo(e) {
    const id = parseInt(e.target.dataset.id);
    const todos = loadTodos();
    const todo = todos.find(t => t.id === id);
    
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos(todos);
        renderTodos();
    }
}

// 할일 삭제
function deleteTodo(e) {
    if (!confirm('정말 삭제하시겠습니까?')) {
        return;
    }
    
    const id = parseInt(e.target.dataset.id);
    const todos = loadTodos();
    const filteredTodos = todos.filter(t => t.id !== id);
    
    saveTodos(filteredTodos);
    renderTodos();
}

// HTML 이스케이프 (XSS 방지)
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 이벤트 리스너 초기화
function initEventListeners() {
    // 필터 버튼 클릭 이벤트
    if (filterBtns && filterBtns.length > 0) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentFilter = btn.dataset.filter;
                renderTodos();
            });
        });
    }
    
    // 엔터키로 할일 추가
    if (todoInput) {
        todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                addTodo();
            }
        });
    }
    
    // 추가 버튼 클릭 이벤트
    if (addBtn) {
        addBtn.addEventListener('click', addTodo);
    }
}

// 초기화 함수
function init() {
    initDOM();
    initEventListeners();
    updateDate();
    renderTodos();
}

// DOM이 로드된 후 실행
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    // DOM이 이미 로드된 경우
    init();
}

