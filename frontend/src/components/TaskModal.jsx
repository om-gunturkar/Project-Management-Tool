import React, { useCallback, useEffect, useState } from 'react'
import { baseControlClasses, DEFAULT_TASK } from '../assets/dummy'
import { AlignLeft, Calendar, CheckCircle, Flag, PlusCircle, Save, X } from 'lucide-react'
import { PRIMARY_BUTTON } from '../assets/dummy'
import { getPreferences } from '../utils/preferences'

const API_BASE = 'http://localhost:4000/api/tasks'

const TaskModal = ({ isOpen, onClose, taskToEdit, onSave, onLogout }) => {
    const [taskData, setTaskData] = useState(DEFAULT_TASK)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const today = new Date().toISOString().split('T')[0];

    useEffect(() => {
        if (!isOpen) return;
        if (taskToEdit) {
            const normalized = taskToEdit.completed === 'Yes' || taskToEdit.completed === true ? 'Yes' : 'No';
            setTaskData({
                ...DEFAULT_TASK,
                title: taskToEdit.title || '',
                description: taskToEdit.description || '',
                priority: taskToEdit.priority || 'Low',
                dueDate: taskToEdit.dueDate?.split('T')[0] || '',
                completed: normalized,
                id: taskToEdit._id,
            });
        } else {
            setTaskData({ ...DEFAULT_TASK, priority: getPreferences().priority });
        }
        setError(null);
    }, [isOpen, taskToEdit]);

    const handleChange = useCallback((e) => {
        const { name, value } = e.target;
        setTaskData(prev => ({
            ...prev,
            [name]: value
        }));
    }, []);

    const getHeaders = useCallback(() => {
        const token = localStorage.getItem('token');
        if (!token) throw new Error('No token found');
        return {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        };
    }, []);

    const handleSubmit = useCallback(async (e) => {
        e.preventDefault();
        if (taskData.dueDate < today) {
            setError("Due Date cannot be in the past");
            return;
        }
        setLoading(true);
        setError(null);

        try {
            const isEdit = Boolean(taskData.id);
            const url = isEdit ? `${API_BASE}/${taskData.id}/gp` : `${API_BASE}/gp`;
            const resp = await fetch(url, {
                method: isEdit ? 'PUT' : 'POST',
                headers: getHeaders(),
                body: JSON.stringify(taskData)
            });

            if (!resp.ok) {
                if (resp.status === 401) return onLogout?.();
                const err = await resp.json();
                throw new Error(err.message || 'Failed to save task');
            }

            const saved = await resp.json();
            onSave?.(saved);
            onClose();
        } catch (err) {
            console.error(err);
            setError(err.message || 'An error occurred while saving the task');
        } finally {
            setLoading(false);
        }
    }, [taskData, today, getHeaders, onSave, onClose, onLogout]);

    if (!isOpen) return null;

    return (
        <div className='fixed inset-0 backdrop-blur-sm bg-black/60 z-50 flex items-center justify-center p-4'>
            <div className='bg-card border border-line rounded-xl max-w-md w-full max-h-full overflow-y-auto shadow-2xl relative p-6 text-ink animate-fadeIn'>

                {/* Header */}
                <div className='flex justify-between items-center mb-6'>
                    <h2 className='text-2xl font-bold text-ink flex items-center gap-2'>
                        {taskData.id ? <Save className='text-accent w-5 h-5' /> :
                            <PlusCircle className='text-accent w-5 h-5' />}
                        {taskData.id ? 'Edit Task' : 'Add New Task'}
                    </h2>

                    <button type="button" aria-label="Close" onClick={onClose} className="p-2 text-muted hover:text-danger hover:bg-danger-soft rounded-lg transition-colors duration-200">
                        <X className='w-5 h-5' />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className='space-y-4'>

                    {/* Error */}
                    {error && (
                        <div className='bg-danger-soft border border-danger text-danger text-sm rounded-lg p-2'>
                            {error}
                        </div>
                    )}

                    {/* Title */}
                    <div>
                        <label className='block text-sm font-medium text-muted mb-1'>Task Title</label>
                        <div className='flex items-center border border-field-border bg-field rounded-lg px-3 py-2.5 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/25'>
                            <input
                                type="text"
                                name="title"
                                required
                                value={taskData.title}
                                onChange={handleChange}
                                className='w-full bg-transparent text-ink placeholder-muted focus:outline-none text-sm'
                                placeholder='Enter Task Title'
                            />
                        </div>
                    </div>

                    {/* Description */}
                    <div>
                        <label className='flex items-center gap-1 text-sm font-medium text-muted mb-1'>
                            <AlignLeft className='w-4 h-4 text-accent' />
                            Description
                        </label>
                        <textarea
                            name="description"
                            rows="3"
                            onChange={handleChange}
                            value={taskData.description}
                            className={baseControlClasses}
                            placeholder='Add Details About Your Tasks'
                        />
                    </div>

                    {/* Priority + Date */}
                    <div className='grid grid-cols-2 gap-4'>
                        <div>
                            <label className='flex items-center gap-1 text-sm font-medium text-muted mb-1'>
                                <Flag className='w-4 h-4 text-accent' />
                                Priority
                            </label>
                            <select
                                name="priority"
                                value={taskData.priority}
                                onChange={handleChange}
                                className={baseControlClasses}
                            >
                                <option>Low</option>
                                <option>Medium</option>
                                <option>High</option>
                            </select>
                        </div>

                        <div>
                            <label className='flex items-center gap-1 text-sm font-medium text-muted mb-1'>
                                <Calendar className='w-4 h-4 text-accent' />
                                Due Date
                            </label>
                            <input
                                type="date"
                                name="dueDate"
                                required
                                min={today}
                                value={taskData.dueDate}
                                onChange={handleChange}
                                className={baseControlClasses}
                            />
                        </div>
                    </div>

                    {/* Status */}
                    <div>
                        <label className='flex items-center gap-1 text-sm font-medium text-muted mb-2'>
                            <CheckCircle className='w-4 h-4 text-accent' />
                            Status
                        </label>
                        <div className='flex gap-4'>
                            {[{ val: 'Yes', label: 'Completed' },
                            { val: 'No', label: 'In Progress' }
                            ].map(({ val, label }) => (
                                <label key={val} className='flex items-center'>
                                    <input
                                        type='radio'
                                        name='completed'
                                        value={val}
                                        checked={taskData.completed === val}
                                        onChange={handleChange}
                                        className='h-4 w-4 accent-accent'
                                    />
                                    <span className='ml-2 text-sm text-muted'>{label}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Submit */}
                    <button
                        type='submit'
                        disabled={loading}
                        className={`w-full ${PRIMARY_BUTTON}`}
                    >
                        {loading ? 'Saving ...' : (
                            taskData.id ? <>
                                <Save className='w-4 h-4' /> Update task
                            </> : <>
                                <PlusCircle className='w-4 h-4' /> Create task
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    )
}

export default TaskModal