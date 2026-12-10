import { useEffect, useState } from 'react';
import { fetchTopics, createTopic, updateTopic, deleteTopic } from './api';
import './App.css';

const CATEGORIES = [
  'React / Frontend',
  'Node / Express',
  'MongoDB / Database',
  'DSA / Problem Solving',
  'System Design',
];

const INITIAL_FORM = {
  title: '',
  category: 'React / Frontend',
  sprintName: 'Sprint 1',
  priority: 'Medium',
  confidence: 'Need Revision',
  estimatedHours: 2,
  hoursLogged: 0,
  targetDate: '',
  resourceUrl: '',
  notes: '',
};

function App() {
  const [topics, setTopics] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    needRevision: 0,
    practicing: 0,
    mastered: 0,
    totalEstimatedHours: 0,
    totalHoursLogged: 0,
  });

  const [confidenceFilter, setConfidenceFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadTopics = async () => {
    try {
      setLoading(true);
      const { data } = await fetchTopics({
        confidence: confidenceFilter,
        category: categoryFilter,
        q: searchQuery,
      });
      setTopics(data.topics || []);
      if (data.stats) setStats(data.stats);
      setError('');
    } catch (err) {
      setError('Backend server connect avvaledu. Port 5000 run avuthundo ledo chudandi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTopics();
  }, [confidenceFilter, categoryFilter, searchQuery]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setError('Please enter a topic title.');
      return;
    }

    const estimatedHours = Number(formData.estimatedHours);
    const hoursLogged = Number(formData.hoursLogged);
    if (!Number.isFinite(estimatedHours) || estimatedHours < 0) {
      setError('Estimated hours must be a non-negative number.');
      return;
    }
    if (!Number.isFinite(hoursLogged) || hoursLogged < 0) {
      setError('Logged hours must be a non-negative number.');
      return;
    }
    if (formData.resourceUrl.trim()) {
      try {
        const resourceUrl = new URL(formData.resourceUrl.trim());
        if (resourceUrl.protocol !== 'http:' && resourceUrl.protocol !== 'https:') {
          throw new Error('Invalid protocol');
        }
      } catch {
        setError('Resource URL must be a valid http:// or https:// link.');
        return;
      }
    }

    try {
      const payload = {
        ...formData,
        title: formData.title.trim(),
        resourceUrl: formData.resourceUrl.trim(),
        estimatedHours,
        hoursLogged,
      };

      if (editingId) {
        await updateTopic(editingId, payload);
        setEditingId(null);
      } else {
        await createTopic(payload);
      }

      setFormData(INITIAL_FORM);
      setError('');
      loadTopics();
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving topic');
    }
  };

  const handleEdit = (topic) => {
    setEditingId(topic._id);
    setFormData({
      title: topic.title || '',
      category: topic.category || 'React / Frontend',
      sprintName: topic.sprintName || 'Sprint 1',
      priority: topic.priority || 'Medium',
      confidence: topic.confidence || 'Need Revision',
      estimatedHours: topic.estimatedHours ?? 2,
      hoursLogged: topic.hoursLogged ?? 0,
      targetDate: topic.targetDate || '',
      resourceUrl: topic.resourceUrl || '',
      notes: topic.notes || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData(INITIAL_FORM);
  };

  const handleStatusChange = async (id, newConfidence) => {
    try {
      await updateTopic(id, { confidence: newConfidence });
      loadTopics();
    } catch (err) {
      setError('Failed to update status');
    }
  };

  const handleLogHour = async (topic) => {
    try {
      const nextHours = (Number(topic.hoursLogged) || 0) + 1;
      await updateTopic(topic._id, { hoursLogged: nextHours });
      loadTopics();
    } catch (err) {
      setError('Failed to log study hour');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteTopic(id);
      if (editingId === id) handleCancelEdit();
      loadTopics();
    } catch (err) {
      setError('Failed to delete topic');
    }
  };

  const masteryPercent =
    stats.total > 0 ? Math.round((stats.mastered / stats.total) * 100) : 0;

  return (
    <div className="container">
      <div className="header">
        <div>
          <span className="badge-pill">MERN Assessment • Skill Sprint Tracker</span>
          <h1>Skill Sprint Tracker</h1>
          <p>Plan sprints, log study hours, attach docs, and track topic mastery</p>
        </div>
        <div className="mastery-box">
          <div className="mastery-top">
            <span>Mastery Progress</span>
            <span>{masteryPercent}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${masteryPercent}%` }} />
          </div>
          <div className="meta" style={{ marginTop: '8px', marginBottom: 0 }}>
            Hours: {stats.totalHoursLogged}h / {stats.totalEstimatedHours}h
          </div>
        </div>
      </div>

      {error && <div className="error-msg">{error}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <h3>{stats.total}</h3>
          <span>Total Topics</span>
        </div>
        <div className="stat-card">
          <h3>{stats.needRevision}</h3>
          <span>Need Revision</span>
        </div>
        <div className="stat-card">
          <h3>{stats.practicing}</h3>
          <span>Practicing</span>
        </div>
        <div className="stat-card">
          <h3>{stats.mastered}</h3>
          <span>Mastered</span>
        </div>
        <div className="stat-card">
          <h3>{stats.totalHoursLogged}h</h3>
          <span>Logged Study Time</span>
        </div>
      </div>

      <form className="panel-card" onSubmit={handleSubmit}>
        <div className="panel-title">
          <span>{editingId ? 'Edit Study Topic' : 'Add New Study Topic'}</span>
        </div>

        <div className="form-grid">
          <input
            type="text"
            placeholder="Topic title (e.g., MongoDB Indexing & Aggregation)"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />
          <select
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Sprint (e.g., Sprint 1)"
            value={formData.sprintName}
            onChange={(e) => setFormData({ ...formData, sprintName: e.target.value })}
          />
          <select
            value={formData.priority}
            onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
          >
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>
          <select
            value={formData.confidence}
            onChange={(e) => setFormData({ ...formData, confidence: e.target.value })}
          >
            <option value="Need Revision">Need Revision</option>
            <option value="Practicing">Practicing</option>
            <option value="Mastered">Mastered</option>
          </select>
        </div>

        <div className="form-grid-secondary">
          <input
            type="number"
            min="0"
            step="0.5"
            placeholder="Estimated hours"
            value={formData.estimatedHours}
            onChange={(e) => setFormData({ ...formData, estimatedHours: e.target.value })}
          />
          <input
            type="date"
            value={formData.targetDate}
            onChange={(e) => setFormData({ ...formData, targetDate: e.target.value })}
          />
          <input
            type="url"
            placeholder="Reference link / docs URL (optional, https://...)"
            value={formData.resourceUrl}
            onChange={(e) => setFormData({ ...formData, resourceUrl: e.target.value })}
          />
        </div>

        <textarea
          placeholder="Key takeaways, revision checklist, or interview notes..."
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
        />

        <div className="form-actions">
          {editingId && (
            <button type="button" className="btn btn-secondary" onClick={handleCancelEdit}>
              Cancel
            </button>
          )}
          <button type="submit" className="btn btn-primary">
            {editingId ? 'Update Topic' : 'Add Topic'}
          </button>
        </div>
      </form>

      <div className="controls-bar">
        <div className="search-filters">
          <input
            type="text"
            className="search-input"
            placeholder="Search topic, sprint, notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <select
            className="category-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-pills">
          {['All', 'Need Revision', 'Practicing', 'Mastered'].map((status) => (
            <button
              key={status}
              type="button"
              className={`pill ${confidenceFilter === status ? 'active' : ''}`}
              onClick={() => setConfidenceFilter(status)}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="panel-card empty-state">Loading study topics...</div>
      ) : topics.length === 0 ? (
        <div className="panel-card empty-state">
          No matching topics found. Add a topic above or clear search/filters.
        </div>
      ) : (
        <div className="topic-list">
          {topics.map((topic) => (
            <div key={topic._id} className="topic-card">
              <div className="topic-main">
                <div className="topic-top">
                  <h4>{topic.title}</h4>
                  <span className="tag">{topic.category}</span>
                  {topic.sprintName && <span className="tag">{topic.sprintName}</span>}
                  <span className={`tag priority-${(topic.priority || 'Medium').toLowerCase()}`}>
                    {topic.priority || 'Medium'}
                  </span>
                </div>

                <div className="meta">
                  Time: {topic.hoursLogged || 0}h / {topic.estimatedHours || 0}h
                  {topic.targetDate ? ` • Target: ${topic.targetDate}` : ''}
                </div>

                {topic.notes && <p className="notes">{topic.notes}</p>}

                {topic.resourceUrl && (
                  <a
                    href={topic.resourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="resource-link"
                  >
                    Open Reference Resource ↗
                  </a>
                )}
              </div>

              <div className="topic-side">
                <select
                  className="status-select"
                  value={topic.confidence}
                  onChange={(e) => handleStatusChange(topic._id, e.target.value)}
                >
                  <option value="Need Revision">Need Revision</option>
                  <option value="Practicing">Practicing</option>
                  <option value="Mastered">Mastered</option>
                </select>

                <div className="card-buttons">
                  <button
                    type="button"
                    className="btn btn-log"
                    onClick={() => handleLogHour(topic)}
                  >
                    +1 hr
                  </button>
                  <button
                    type="button"
                    className="btn btn-edit"
                    onClick={() => handleEdit(topic)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-delete"
                    onClick={() => handleDelete(topic._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;