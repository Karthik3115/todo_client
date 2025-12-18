import React, { useState, useEffect } from 'react'
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import IconButton from '@mui/material/IconButton';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';

const App = () => {
  const [task, setTask] = useState('');
  const [tasks, setTasks] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');

  const fetchTasks = async () => {
    try {
      const response = await fetch('http://localhost:3000/taskmanager/gettask');
      const data = await response.json();
      setTasks(data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  const addTask = async () => {
    if (!task.trim()) return;

    console.log('Adding task:', task);
    try {
      const response = await fetch('http://localhost:3000/taskmanager/addtask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          task: task,
          completed: false
        })
      });

      console.log('Response status:', response.status);
      if (response.ok) {
        console.log('Task added successfully');
        setTask('');
        fetchTasks();
      } else {
        console.error('Failed to add task:', response.statusText);
      }
    } catch (error) {
      console.error('Error adding task:', error);
    }
  };

  const handleUpdate = async () => {
    if (!editText.trim() || !editingId) return;

    try {
      const response = await fetch(`http://localhost:3000/taskmanager/updatetask/${editingId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          task: editText,
          completed: false
        })
      });

      if (response.ok) {
        console.log('Task updated successfully');
        setEditingId(null);
        setEditText('');
        fetchTasks();
      } else {
        console.error('Failed to update task');
        alert('Failed to update task. Please ensure server is running.');
      }
    } catch (error) {
      console.error('Error updating task:', error);
      alert('Error updating task');
    }
  };

  const deleteTask = async (id) => {
    try {
      const response = await fetch(`http://localhost:3000/taskmanager/deletetask/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchTasks();
      } else {
        const errorData = await response.json();
        alert(`Failed to delete task: ${errorData.message || response.statusText}`);
        console.error('Failed to delete task');
      }
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  return (
    <Box sx={{ maxWidth: '100%', p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Task Manager
      </Typography>

      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <TextField
          fullWidth
          label="Enter task"
          value={task}
          onChange={(e) => setTask(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && addTask()}
        />
        <Button
          variant="contained"
          onClick={addTask}
          sx={{ minWidth: 120 }}
        >
          ADD TASK
        </Button>
      </Box>

      <Box sx={{ width: '100%' }}>
        {tasks.map((taskItem) => (
          <Card key={taskItem._id} sx={{ mb: 2, width: '100%' }}>
            <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              {editingId === taskItem._id ? (
                <TextField
                  variant="standard"
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleUpdate()}
                  InputProps={{ disableUnderline: true }}
                  sx={{ mr: 2, flex: 1 }}
                />
              ) : (
                <Typography variant="body1" sx={{ flex: 1 }}>
                  {taskItem.task}
                </Typography>
              )}
              <Box sx={{ display: 'flex', flexShrink: 0 }}>
                {editingId === taskItem._id ? (
                  <>
                    <IconButton
                      aria-label="save"
                      color="primary"
                      onClick={handleUpdate}
                    >
                      <CheckIcon />
                    </IconButton>
                    <IconButton
                      aria-label="cancel"
                      color="error"
                      onClick={() => {
                        setEditingId(null);
                        setEditText('');
                      }}
                    >
                      <CloseIcon />
                    </IconButton>
                  </>
                ) : (
                  <IconButton
                    aria-label="edit"
                    sx={{ color: 'grey' }}
                    onClick={() => {
                      setEditText(taskItem.task);
                      setEditingId(taskItem._id);
                    }}
                  >
                    <EditIcon />
                  </IconButton>
                )}
                <IconButton
                  aria-label="delete"
                  sx={{ color: 'grey' }}
                  onClick={() => deleteTask(taskItem._id)}
                >
                  <DeleteIcon />
                </IconButton>
              </Box>
            </CardContent>
          </Card>
        ))}
        {tasks.length === 0 && (
          <Typography variant="body2" color="text.secondary">
            No tasks yet. Add your first task!
          </Typography>
        )}
      </Box>
    </Box>
  )
}

export default App