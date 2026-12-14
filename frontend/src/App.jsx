import { useEffect, useId, useRef, useState } from 'react';
import {
  createTask,
  deleteTask,
  fetchHealth,
  fetchTask,
  fetchTasks,
  updateTask,
} from './api/tasks.js';

const PRIORITIES = ['low', 'medium', 'high'];

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [health, setHealth] = useState({ status: 'checking', database: 'checking' });
  const [filter, setFilter] = useState('all');
  const [statusMessage, setStatusMessage] = useState('');

  // Create form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // View/Edit modal state
  const [selectedTask, setSelectedTask] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPriority, setEditPriority] = useState('medium');
  const [editCompleted, setEditCompleted] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState('');

  // Delete confirmation modal state
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const detailDialogRef = useRef(null);
  const deleteDialogRef = useRef(null);
  const titleInputRef = useRef(null);

  const formHeadingId = useId();
  const titleId = useId();
  const titleErrorId = useId();
  const descId = useId();

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const [tasksRes, healthRes] = await Promise.all([
        fetchTasks(),
        fetchHealth().catch(() => ({ status: 'error', database: 'disconnected' })),
      ]);
      setTasks(tasksRes.tasks || []);
      setHealth(healthRes);
    } catch (err) {
      setError(err.message || 'Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleCreateSubmit(e) {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setFormError('Please enter a task title.');
      titleInputRef.current?.focus();
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      const { task } = await createTask({
        title: trimmedTitle,
        description: description.trim(),
        priority,
      });
      setTasks((prev) => [task, ...prev]);
      setTitle('');
      setDescription('');
      setPriority('medium');
      setStatusMessage(`Task "${task.title}" created.`);
    } catch (err) {
      setFormError(err.message || 'Could not create task.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleComplete(task) {
    setError('');
    try {
      const { task: updated } = await updateTask(task.id, {
        completed: !task.completed,
      });
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      setStatusMessage(
        `Task "${updated.title}" marked as ${updated.completed ? 'completed' : 'active'}.`
      );
    } catch (err) {
      setError(err.message || 'Could not update task.');
    }
  }

  async function openTaskModal(taskId) {
    setEditError('');
    try {
      const { task } = await fetchTask(taskId);
      setSelectedTask(task);
      setEditTitle(task.title);
      setEditDescription(task.description || '');
      setEditPriority(task.priority);
      setEditCompleted(task.completed);
      detailDialogRef.current?.showModal();
    } catch (err) {
      setError(err.message || 'Could not load task details.');
    }
  }

  function closeTaskModal() {
    detailDialogRef.current?.close();
    setSelectedTask(null);
  }

  async function handleEditSubmit(e) {
    e.preventDefault();
    if (!selectedTask) return;

    const trimmedTitle = editTitle.trim();
    if (!trimmedTitle) {
      setEditError('Title is required.');
      return;
    }

    setSavingEdit(true);
    setEditError('');
    try {
      const { task: updated } = await updateTask(selectedTask.id, {
        title: trimmedTitle,
        description: editDescription.trim(),
        priority: editPriority,
        completed: editCompleted,
      });
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      setStatusMessage(`Task "${updated.title}" updated.`);
      closeTaskModal();
    } catch (err) {
      setEditError(err.message || 'Could not save changes.');
    } finally {
      setSavingEdit(false);
    }
  }

  function openDeleteModal(task) {
    setTaskToDelete(task);
    deleteDialogRef.current?.showModal();
  }

  function closeDeleteModal() {
    deleteDialogRef.current?.close();
    setTaskToDelete(null);
  }

  async function handleConfirmDelete() {
    if (!taskToDelete) return;
    setDeleting(true);
    try {
      await deleteTask(taskToDelete.id);
      setTasks((prev) => prev.filter((t) => t.id !== taskToDelete.id));
      setStatusMessage(`Task "${taskToDelete.title}" deleted.`);
      closeDeleteModal();
    } catch (err) {
      setError(err.message || 'Could not delete task.');
      closeDeleteModal();
    } finally {
      setDeleting(false);
    }
  }

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'active') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });

  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>Task Manager</h1>
          <p className="subtitle">Three-Tier Docker Portfolio App (React · Express · PostgreSQL)</p>
        </div>
        <div className={`health-pill health-${health.status}`} aria-live="polite">
          <span className="health-dot" aria-hidden="true" />
          <span>
            API: {health.status === 'ok' ? 'Healthy' : health.status} · DB: {health.database}
          </span>
        </div>
      </header>

      <div className="visually-hidden" role="status" aria-live="polite">
        {statusMessage}
      </div>

      <main className="app-main">
        <section className="card" aria-labelledby={formHeadingId}>
          <h2 id={formHeadingId}>Add a Task</h2>
          <form onSubmit={handleCreateSubmit} noValidate>
            <div className="field">
              <label htmlFor={titleId}>
                Title <span aria-hidden="true">*</span>
              </label>
              <input
                ref={titleInputRef}
                id={titleId}
                name="title"
                type="text"
                required
                maxLength={150}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (formError) setFormError('');
                }}
                aria-invalid={formError ? 'true' : 'false'}
                aria-describedby={formError ? titleErrorId : undefined}
                placeholder="e.g., Write backend Dockerfile"
              />
              {formError && (
                <p id={titleErrorId} className="error-text">
                  <span role="img" aria-label="Error">
                    ❌
                  </span>{' '}
                  {formError}
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor={descId}>Description</label>
              <textarea
                id={descId}
                name="description"
                rows={3}
                maxLength={2000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional notes or acceptance criteria..."
              />
            </div>

            <fieldset className="priority-fieldset">
              <legend>Priority</legend>
              <div className="radio-group">
                {PRIORITIES.map((level) => (
                  <label key={level} className="radio-label">
                    <input
                      type="radio"
                      name="priority"
                      value={level}
                      checked={priority === level}
                      onChange={() => setPriority(level)}
                    />
                    <span className="capitalize">{level}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create Task'}
            </button>
          </form>
        </section>

        <section className="card" aria-labelledby="tasks-heading">
          <div className="list-header">
            <div>
              <h2 id="tasks-heading">Tasks</h2>
              <p className="muted">
                {tasks.length} total · {completedCount} completed
              </p>
            </div>
            <div className="filter-group" role="group" aria-label="Filter tasks">
              {['all', 'active', 'completed'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`btn btn-tab ${filter === tab ? 'active' : ''}`}
                  onClick={() => setFilter(tab)}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="alert-error" role="alert">
              <span>{error}</span>
              <button type="button" className="btn btn-secondary" onClick={loadData}>
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <p className="state-message">Loading tasks...</p>
          ) : filteredTasks.length === 0 ? (
            <p className="state-message">
              {tasks.length === 0
                ? 'No tasks yet. Create your first task above.'
                : `No ${filter} tasks found.`}
            </p>
          ) : (
            <ul className="task-list">
              {filteredTasks.map((task) => (
                <li key={task.id} className={`task-item ${task.completed ? 'is-completed' : ''}`}>
                  <div className="task-main">
                    <input
                      type="checkbox"
                      id={`task-check-${task.id}`}
                      checked={task.completed}
                      onChange={() => handleToggleComplete(task)}
                      aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'completed'}`}
                    />
                    <div className="task-content">
                      <label htmlFor={`task-check-${task.id}`} className="task-title">
                        {task.title}
                      </label>
                      {task.description && <p className="task-desc">{task.description}</p>}
                      <div className="task-meta">
                        <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                        <span>Updated {formatDate(task.updated_at)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="task-actions">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => openTaskModal(task.id)}
                    >
                      View / Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => openDeleteModal(task)}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      {/* Native Modal Dialog for Viewing & Editing a Task */}
      <dialog ref={detailDialogRef} aria-labelledby="edit-dialog-title">
        {selectedTask && (
          <form onSubmit={handleEditSubmit} noValidate>
            <h1 id="edit-dialog-title" className="dialog-title">
              Task #{selectedTask.id}
            </h1>
            <p className="muted dialog-dates">
              Created {formatDate(selectedTask.created_at)} · Updated{' '}
              {formatDate(selectedTask.updated_at)}
            </p>

            <div className="field">
              <label htmlFor="edit-title">
                Title <span aria-hidden="true">*</span>
              </label>
              <input
                id="edit-title"
                type="text"
                required
                maxLength={150}
                value={editTitle}
                onChange={(e) => {
                  setEditTitle(e.target.value);
                  if (editError) setEditError('');
                }}
              />
              {editError && (
                <p className="error-text">
                  <span role="img" aria-label="Error">
                    ❌
                  </span>{' '}
                  {editError}
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor="edit-desc">Description</label>
              <textarea
                id="edit-desc"
                rows={4}
                maxLength={2000}
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
              />
            </div>

            <fieldset className="priority-fieldset">
              <legend>Priority</legend>
              <div className="radio-group">
                {PRIORITIES.map((level) => (
                  <label key={level} className="radio-label">
                    <input
                      type="radio"
                      name="edit-priority"
                      value={level}
                      checked={editPriority === level}
                      onChange={() => setEditPriority(level)}
                    />
                    <span className="capitalize">{level}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <label className="checkbox-inline">
              <input
                type="checkbox"
                checked={editCompleted}
                onChange={(e) => setEditCompleted(e.target.checked)}
              />
              <span>Completed</span>
            </label>

            <div className="dialog-actions">
              <button type="button" className="btn btn-secondary" onClick={closeTaskModal}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={savingEdit}>
                {savingEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}
      </dialog>

      {/* Native Modal Dialog for Delete Confirmation */}
      <dialog ref={deleteDialogRef} aria-labelledby="delete-dialog-title">
        {taskToDelete && (
          <div>
            <h1 id="delete-dialog-title" className="dialog-title">
              Delete this task?
            </h1>
            <p className="dialog-body">
              Are you sure you want to delete <strong>{taskToDelete.title}</strong>? This action
              cannot be undone.
            </p>
            <div className="dialog-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={closeDeleteModal}
                autoFocus
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleConfirmDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete Task'}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
