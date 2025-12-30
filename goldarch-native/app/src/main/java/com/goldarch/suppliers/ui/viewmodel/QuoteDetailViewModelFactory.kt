package com.goldarch.suppliers.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import com.goldarch.suppliers.domain.repository.SupabaseRepository

class QuoteDetailViewModelFactory(
    private val repository: SupabaseRepository,
    private val quoteId: String
) : ViewModelProvider.Factory {
    override fun <T : ViewModel> create(modelClass: Class<T>): T {
        if (modelClass.isAssignableFrom(QuoteDetailViewModel::class.java)) {
            @Suppress("UNCHECKED_CAST")
            return QuoteDetailViewModel(repository, quoteId) as T
        }
        throw IllegalArgumentException("Unknown ViewModel class")
    }
}
