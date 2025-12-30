package com.goldarch.suppliers.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.goldarch.suppliers.domain.model.Task
import com.goldarch.suppliers.domain.repository.SupabaseRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

sealed class TaskDetailUiState {
    data object Loading : TaskDetailUiState()
    data class Success(val task: Task?) : TaskDetailUiState()
    data class Error(val message: String) : TaskDetailUiState()
}

class TaskDetailViewModel(
    private val repository: SupabaseRepository,
    private val taskId: String
) : ViewModel() {
    private val _state = MutableStateFlow<TaskDetailUiState>(TaskDetailUiState.Loading)
    val state: StateFlow<TaskDetailUiState> = _state

    init {
        refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            runCatching { repository.getTask(taskId) }
                .onSuccess { _state.value = TaskDetailUiState.Success(it) }
                .onFailure { _state.value = TaskDetailUiState.Error(it.message ?: "Failed to load task") }
        }
    }
}
