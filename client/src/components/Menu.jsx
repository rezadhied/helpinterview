import React, { useState } from 'react';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragOverlay,
    defaultDropAnimationSideEffects,
} from '@dnd-kit/core';
import {
    SortableContext,
    sortableKeyboardCoordinates,
    rectSortingStrategy,
    useSortable,
    verticalListSortingStrategy
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const SortableItem = ({ topic, isEditMode, onSelect, onDelete, overlay }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id: topic.id, data: { try: topic } });

    const style = {
        transform: CSS.Translate.toString(transform),
        transition,
        position: 'relative',
        opacity: isDragging ? 0.3 : 1,
        zIndex: isDragging ? 999 : 1,
    };

    return (
        <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
            <div
                onClick={(e) => {
                    if (!isEditMode && !isDragging) onSelect(topic);
                }}
                style={{
                    width: '100%',
                    background: 'var(--card-bg)',
                    border: '1px solid var(--card-border)',
                    padding: '1.5rem', // Increased padding for better look
                    borderRadius: '12px', // More rounded
                    textAlign: 'center',
                    fontSize: '1rem', // Slightly larger font
                    fontWeight: '600',
                    color: 'var(--text-color)',
                    boxShadow: overlay ? '0 12px 24px rgba(0,0,0,0.1)' : '0 4px 6px rgba(0,0,0,0.05)',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '80px', // Taller cards
                    cursor: 'grab',
                    touchAction: 'none'
                }}
            >
                {topic.title}
                {isEditMode && (
                    <button
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                            e.stopPropagation();
                            onDelete(topic.id);
                        }}
                        style={{
                            position: 'absolute',
                            top: '-8px',
                            right: '-8px',
                            background: '#dc3545',
                            color: 'white',
                            borderRadius: '50%',
                            width: '24px',
                            height: '24px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '12px',
                            border: '2px solid white',
                            cursor: 'pointer',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                        }}
                    >
                        ✕
                    </button>
                )}
            </div>
        </div>
    );
};

const CategoryColumn = ({ category, topics, onSelect, isEditMode, onDelete, onUpdateCategoryName }) => {
    const { setNodeRef } = useSortable({
        id: category.id,
        data: {
            type: 'Column',
            category,
        },
    });

    const [isRenaming, setIsRenaming] = useState(false);
    const [newName, setNewName] = useState(category.title);

    const handleRename = () => {
        if (newName.trim() !== category.title) {
            onUpdateCategoryName(category.id, newName);
        }
        setIsRenaming(false);
    }

    return (
        <div
            ref={setNodeRef}
            style={{
                background: 'var(--card-bg)', // Slight bg for column
                borderRadius: '16px',
                padding: '1.2rem',
                minWidth: '280px',
                flexShrink: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                border: '1px solid var(--card-border)'
            }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                {isRenaming ? (
                    <input
                        autoFocus
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        onBlur={handleRename}
                        onKeyDown={(e) => e.key === 'Enter' && handleRename()}
                        style={{ width: '100%', padding: '6px', borderRadius: '4px', border: '1px solid var(--primary)' }}
                    />
                ) : (
                    <h3
                        onDoubleClick={() => setIsRenaming(true)}
                        style={{
                            margin: 0,
                            fontSize: '1.1rem',
                            color: 'var(--primary-dark)',
                            fontWeight: 'bold',
                            cursor: 'text'
                        }}
                        title="Double click to rename"
                    >
                        {category.title}
                    </h3>
                )}
                <span style={{ fontSize: '0.85rem', color: 'var(--text-color)', opacity: 0.7, background: 'rgba(0,0,0,0.05)', padding: '2px 8px', borderRadius: '12px' }}>
                    {topics.length}
                </span>
            </div>

            <SortableContext items={topics.map(t => t.id)} strategy={verticalListSortingStrategy}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', minHeight: '50px' }}>
                    {topics.map(topic => (
                        <SortableItem
                            key={topic.id}
                            topic={topic}
                            onSelect={onSelect}
                            isEditMode={isEditMode}
                            onDelete={onDelete}
                        />
                    ))}
                </div>
            </SortableContext>
        </div>
    );
}

const Menu = ({ topics, categories, onSelect, onAdd, onDelete, onReorder, onMoveTopic, onUpdateCategoryName }) => {
    const [isEditMode, setIsEditMode] = useState(false);
    const [viewMode, setViewMode] = useState('normal'); // Default to 'normal' (Grid)
    const [activeDragItem, setActiveDragItem] = useState(null);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 5,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragStart = (event) => {
        const { active } = event;
        const topic = topics.find(t => t.id === active.id);
        if (topic) setActiveDragItem(topic);
    }

    const handleDragEnd = (event) => {
        const { active, over } = event;
        setActiveDragItem(null);

        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        if (viewMode === 'normal') {
            if (activeId !== overId) {
                onReorder(activeId, overId);
            }
        } else {
            onMoveTopic(activeId, overId);
        }
    };

    return (
        <div className="menu-container animate-fade-in" style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                <h1 style={{ color: 'var(--primary)', margin: 0, fontSize: '2rem', fontWeight: '800', whiteSpace: 'nowrap' }}>Interview Helper</h1>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button
                        onClick={() => setViewMode(prev => prev === 'normal' ? 'category' : 'normal')}
                        style={{
                            background: 'transparent',
                            color: 'var(--primary)',
                            border: '2px solid var(--primary)',
                            padding: '0.5rem 1rem',
                            borderRadius: '8px',
                            fontSize: '0.95rem',
                            fontWeight: '600',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                        }}
                    >
                        View: {viewMode === 'normal' ? 'Grid' : 'Category'}
                    </button>
                    <button
                        onClick={() => setIsEditMode(!isEditMode)}
                        style={{
                            background: isEditMode ? 'var(--primary)' : 'transparent',
                            color: isEditMode ? '#fff' : 'var(--text-color)',
                            border: '2px solid var(--primary)',
                            padding: '0.5rem 1rem',
                            borderRadius: '8px',
                            fontSize: '0.95rem',
                            fontWeight: '600',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                        }}
                    >
                        {isEditMode ? 'Done Editing' : 'Edit Mode'}
                    </button>
                </div>
            </div>

            <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
            >
                {topics.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-color)', opacity: 0.6 }}>
                        <h2>No topics found.</h2>
                        <p>Click "Edit Mode" then "+ Add" to create one.</p>
                    </div>
                )}

                {viewMode === 'normal' ? (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, 1fr)',
                        gap: '2rem', // Fixed gap
                        padding: '1rem'
                    }}>
                        <SortableContext items={topics.map(t => t.id)} strategy={rectSortingStrategy}>
                            {topics.map(topic => (
                                <SortableItem
                                    key={topic.id}
                                    topic={topic}
                                    isEditMode={isEditMode}
                                    onSelect={onSelect}
                                    onDelete={onDelete}
                                />
                            ))}
                        </SortableContext>
                        {isEditMode && (
                            <button
                                onClick={() => { const t = prompt("Title:"); if (t) onAdd(t); }}
                                style={{
                                    border: '2px dashed var(--primary)',
                                    borderRadius: '12px',
                                    color: 'var(--primary)',
                                    minHeight: '80px',
                                    background: 'transparent',
                                    fontSize: '1.2rem',
                                    cursor: 'pointer'
                                }}
                            >
                                + Add New Topic
                            </button>
                        )}
                    </div>
                ) : (
                    <div style={{
                        display: 'flex',
                        overflowX: 'auto',
                        gap: '1.5rem',
                        paddingBottom: '2rem',
                        alignItems: 'flex-start',
                        minHeight: '600px'
                    }}>
                        {categories.map(category => (
                            <CategoryColumn
                                key={category.id}
                                category={category}
                                topics={topics.filter(t => t.categoryId === category.id)}
                                onSelect={onSelect}
                                isEditMode={isEditMode}
                                onDelete={onDelete}
                                onUpdateCategoryName={onUpdateCategoryName}
                            />
                        ))}
                    </div>
                )}

                <DragOverlay dropAnimation={defaultDropAnimationSideEffects({ styles: { active: { opacity: '0.5' } } })}>
                    {activeDragItem ? (
                        <SortableItem topic={activeDragItem} overlay />
                    ) : null}
                </DragOverlay>

            </DndContext>
        </div>
    );
};

export default Menu;
