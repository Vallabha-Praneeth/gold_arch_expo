package com.goldarch.suppliers.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.goldarch.suppliers.domain.model.Activity
import com.goldarch.suppliers.domain.repository.SupabaseRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

sealed class ActivityDetailUiState {
    data object Loading : ActivityDetailUiState()
    data class Success(val activity: Activity?) : ActivityDetailUiState()
    data class Error(val message: String) : ActivityDetailUiState()
}

class ActivityDetailViewModel(
    private val repository: SupabaseRepository,
    private val activityId: String
) : ViewModel() {
    private val _state = MutableStateFlow<ActivityDetailUiState>(ActivityDetailUiState.Loading)
    val state: StateFlow<ActivityDetailUiState> = _state

    init {
        refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            runCatching { repository.getActivity(activityId) }
                .onSuccess { _state.value = ActivityDetailUiState.Success(it) }
                .onFailure { _state.value = ActivityDetailUiState.Error(it.message ?: "Failed to load activity") }
        }
    }
}
