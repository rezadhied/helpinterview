const API_URL = 'http://localhost:5000/api';

export const fetchData = async () => {
    const response = await fetch(`${API_URL}/data`);
    if (!response.ok) {
        throw new Error('Failed to fetch data');
    }
    return response.json();
};

export const saveData = async (data) => {
    const response = await fetch(`${API_URL}/data`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });
    if (!response.ok) {
        throw new Error('Failed to save data');
    }
    return response.json();
}

export const updateTopic = async (topic) => {
    const response = await fetch(`${API_URL}/topics/update`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(topic),
    });
    if (!response.ok) {
        throw new Error('Failed to update topic');
    }
    return response.json();
};
