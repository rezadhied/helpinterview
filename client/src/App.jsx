import React, { useState, useEffect } from 'react';
import { fetchData, saveData, updateTopic } from './services/api';
import Menu from './components/Menu';
import DetailView from './components/DetailView';
import ThemeToggle from './components/ThemeToggle';
import { arrayMove } from '@dnd-kit/sortable';

function App() {
  const [topics, setTopics] = useState([]);
  const [categories, setCategories] = useState([]);
  const [view, setView] = useState('menu'); // 'menu' | 'detail'
  const [selectedTopicId, setSelectedTopicId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const data = await fetchData();
      setTopics(data.topics || []);
      setCategories(data.categories || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectTopic = (topic) => {
    setSelectedTopicId(topic.id);
    setView('detail');
  };

  const handleBack = () => {
    setView('menu');
  };

  const persistData = async (newTopics, newCategories) => {
    await saveData({
      topics: newTopics || topics,
      categories: newCategories || categories
    });
  }

  const handleSaveTopic = async (updatedTopic) => {
    try {
      setTopics(prev => prev.map(t => t.id === updatedTopic.id ? updatedTopic : t));
      await updateTopic(updatedTopic);
    } catch (error) {
      console.error("Failed to save", error);
    }
  };

  const handleAddTopic = async (title) => {
    const newTopic = {
      id: Date.now().toString(),
      title: title || "New Topic",
      content: "",
      categoryId: "uncategorized" // Default
    };
    const newTopics = [...topics, newTopic];
    setTopics(newTopics);
    await persistData(newTopics);
  };

  const handleDeleteTopic = async (topicId) => {
    if (!window.confirm("Delete topic?")) return;
    const newTopics = topics.filter(t => t.id !== topicId);
    setTopics(newTopics);
    await persistData(newTopics);
  };

  // Handle reordering in list OR moving between categories
  const handleMoveTopic = async (activeId, overId) => {
    // Find source topic
    const activeTopic = topics.find(t => t.id === activeId);
    const overTopic = topics.find(t => t.id === overId);

    // If dropped over a topic
    if (overTopic) {
      // Same category? Reorder.
      if (activeTopic.categoryId === overTopic.categoryId) {
        const categoryTopics = topics.filter(t => t.categoryId === activeTopic.categoryId);
        const oldIndex = categoryTopics.findIndex(t => t.id === activeId);
        const newIndex = categoryTopics.findIndex(t => t.id === overId);

        // We need to reorder within the global list carefully, or just swap positions roughly.
        // A simpler way for this app: Just swap their positions in the main array relative to each other.
        // Or better, since we don't have explicit "order" field, we rely on array index.

        // Let's use dnd-kit's arrayMove on the full list? No, that mixes categories.
        // Correct way: Extract sub-list, reorder, splice back.
        // Simpler hack for MVP: Just put them in the order dnd-kit says for that subset.

        // 1. Get all other topics
        const otherTopics = topics.filter(t => t.categoryId !== activeTopic.categoryId);
        // 2. Get current category topics reordered
        const reorderedSubList = arrayMove(categoryTopics, oldIndex, newIndex);
        // 3. Merge
        const newTopics = [...otherTopics, ...reorderedSubList];
        // NOTE: This changes global order of blocks, but maintains category grouping implicitly if we render by filter.

        setTopics(newTopics);
        persistData(newTopics);
      } else {
        // Different category -> Move to new category
        const newTopics = topics.map(t => {
          if (t.id === activeId) return { ...t, categoryId: overTopic.categoryId };
          return t;
        });
        setTopics(newTopics);
        persistData(newTopics);
      }
    } else {
      // Check if dropped on a column (category) directly (if we made columns droppable)
      // In simpler dnd implementation, we often drop on items. 
      // If we drop on an empty column, the "over" might be the category container ID.
      const category = categories.find(c => c.id === overId);
      if (category) {
        const newTopics = topics.map(t => {
          if (t.id === activeId) return { ...t, categoryId: category.id };
          return t;
        });
        setTopics(newTopics);
        persistData(newTopics);
      }
    }
  };

  const handleReorder = async (activeId, overId) => {
    // Logic for Normal View reorder
    setTopics((items) => {
      const oldIndex = items.findIndex((item) => item.id === activeId);
      const newIndex = items.findIndex((item) => item.id === overId);
      const newTopics = arrayMove(items, oldIndex, newIndex);
      persistData(newTopics);
      return newTopics;
    });
  }

  const handleUpdateCategoryName = async (id, newName) => {
    const newCategories = categories.map(c => c.id === id ? { ...c, title: newName } : c);
    setCategories(newCategories);
    await persistData(null, newCategories);
  }

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Loading...</div>;

  const selectedTopic = topics.find(t => t.id === selectedTopicId);

  return (
    <>
      <ThemeToggle />
      {view === 'menu' && (
        <Menu
          topics={topics}
          categories={categories}
          onSelect={handleSelectTopic}
          onAdd={handleAddTopic}
          onDelete={handleDeleteTopic}
          onReorder={handleReorder}
          onMoveTopic={handleMoveTopic}
          onUpdateCategoryName={handleUpdateCategoryName}
        />
      )}
      {view === 'detail' && selectedTopic && (
        <DetailView
          topic={selectedTopic}
          onBack={handleBack}
          onSave={handleSaveTopic}
        />
      )}
    </>
  );
}

export default App;
