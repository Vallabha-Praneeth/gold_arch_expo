package com.goldarch.suppliers.ui.screens

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.goldarch.suppliers.data.di.LocalSupabaseRepository
import com.goldarch.suppliers.ui.components.StatusChip
import com.goldarch.suppliers.ui.viewmodel.TaskDetailUiState
import com.goldarch.suppliers.ui.viewmodel.TaskDetailViewModel
import com.goldarch.suppliers.ui.viewmodel.TaskDetailViewModelFactory

@Composable
fun TaskDetailScreen(taskId: String) {
    val repository = LocalSupabaseRepository.current
    val viewModel: TaskDetailViewModel = viewModel(
        factory = TaskDetailViewModelFactory(repository, taskId)
    )
    val state by viewModel.state.collectAsState()

    Column(modifier = Modifier.fillMaxSize().padding(24.dp)) {
        Text(text = "Task Details")
        when (val current = state) {
            is TaskDetailUiState.Loading -> Text(text = "Loading task...")
            is TaskDetailUiState.Error -> Text(text = current.message)
            is TaskDetailUiState.Success -> {
                val task = current.task
                if (task == null) {
                    Text(text = "Task not found.")
                } else {
                    Text(text = task.title)
                    StatusChip(label = task.status)
                    Text(text = "Priority: ${task.priority}")
                    Text(text = "Due: ${task.dueDate ?: "-"}")
                }
            }
        }
    }
}
