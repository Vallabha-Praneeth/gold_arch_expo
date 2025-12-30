package com.goldarch.suppliers.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import com.goldarch.suppliers.domain.repository.SupabaseRepository

class MaterialDetailViewModelFactory(
    private val repository: SupabaseRepository,
    private val materialId: String
) : ViewModelProvider.Factory {
    override fun <T : ViewModel> create(modelClass: Class<T>): T {
        if (modelClass.isAssignableFrom(MaterialDetailViewModel::class.java)) {
            @Suppress("UNCHECKED_CAST")
            return MaterialDetailViewModel(repository, materialId) as T
        }
        throw IllegalArgumentException("Unknown ViewModel class")
    }
}
