import React, { useState, useEffect } from 'react';

const DetailView = ({ topic, onBack, onSave }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editedTitle, setEditedTitle] = useState(topic.title);
    const [editedContent, setEditedContent] = useState(topic.content);

    // Reset state when topic changes
    useEffect(() => {
        setEditedTitle(topic.title);
        setEditedContent(topic.content);
        setIsEditing(false);
    }, [topic]);

    const handleSave = () => {
        onSave({
            ...topic,
            title: editedTitle,
            content: editedContent
        });
        setIsEditing(false);
    };

    return (
        <div className="detail-container animate-fade-in" style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto', position: 'relative' }}>
            <button
                onClick={onBack}
                style={{
                    marginBottom: '1rem',
                    background: 'transparent',
                    color: 'var(--primary)',
                    fontSize: '1rem',
                    padding: '0'
                }}
            >
                ← Back to Menu
            </button>

            <div style={{
                background: 'var(--card-bg)',
                padding: '2rem',
                borderRadius: '16px',
                boxShadow: '0 10px 25px rgba(0,0,0,0.05)',
                border: '1px solid var(--card-border)'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                    {isEditing ? (
                        <input
                            value={editedTitle}
                            onChange={(e) => setEditedTitle(e.target.value)}
                            style={{ fontSize: '2rem', width: '100%', fontWeight: 'bold', marginRight: '1rem' }}
                        />
                    ) : (
                        <h1 style={{ fontSize: '2.5rem', flex: 1, color: 'var(--primary-dark)' }}>{topic.title}</h1>
                    )}

                    <button
                        onClick={isEditing ? handleSave : () => setIsEditing(true)}
                        style={{
                            background: isEditing ? '#28a745' : 'var(--primary)',
                            color: '#fff',
                            padding: '0.5rem 1.2rem',
                            borderRadius: '8px',
                            fontSize: '0.9rem',
                            marginLeft: '1rem',
                            minWidth: '80px'
                        }}
                    >
                        {isEditing ? 'Save' : 'Edit'}
                    </button>

                    {isEditing && (
                        <button
                            onClick={() => setIsEditing(false)}
                            style={{
                                background: '#dc3545',
                                color: '#fff',
                                padding: '0.5rem 1.2rem',
                                borderRadius: '8px',
                                fontSize: '0.9rem',
                                marginLeft: '0.5rem'
                            }}
                        >
                            Cancel
                        </button>
                    )}
                </div>

                <div style={{ fontSize: '1.1rem', lineHeight: '1.8', whiteSpace: 'pre-wrap' }}>
                    {isEditing ? (
                        <textarea
                            value={editedContent}
                            onChange={(e) => setEditedContent(e.target.value)}
                            style={{ width: '100%', minHeight: '400px', resize: 'vertical' }}
                        />
                    ) : (
                        <div style={{ color: 'var(--text-color)' }}>
                            {topic.content || <em style={{ opacity: 0.6 }}>No content yet...</em>}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DetailView;
