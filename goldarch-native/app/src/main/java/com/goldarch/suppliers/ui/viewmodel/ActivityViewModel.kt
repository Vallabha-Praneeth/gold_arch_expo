package com.goldarch.suppliers.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.goldarch.suppliers.domain.model.Activity
import com.goldarch.suppliers.domain.repository.SupabaseRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

sealed class ActivityUiState {
    data object Loading : ActivityUiState()
    data class Success(val activities: List<Activity>) : ActivityUiState()
    data class Error(val message: String) : ActivityUiState()
}

class ActivityViewModel(private val repository: SupabaseRepository) : ViewModel() {
    private val _state = MutableStateFlow<ActivityUiState>(ActivityUiState.Loading)
    val state: StateFlow<ActivityUiState> = _state

    init {
        refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            runCatching { repository.getActivities() }
                .onSuccess { _state.value = ActivityUiState.Success(it) }
                .onFailure { _state.value = ActivityUiState.Error(it.message ?: "Failed to load activity") }
        }
    }
}
