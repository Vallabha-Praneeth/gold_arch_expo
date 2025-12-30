package com.goldarch.suppliers.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.goldarch.suppliers.data.di.LocalAuthRepository
import com.goldarch.suppliers.data.di.LocalSessionStore
import com.goldarch.suppliers.ui.viewmodel.LoginUiState
import com.goldarch.suppliers.ui.viewmodel.LoginViewModel
import com.goldarch.suppliers.ui.viewmodel.LoginViewModelFactory

@Composable
fun LoginScreen(onLoginSuccess: () -> Unit) {
    val email = remember { mutableStateOf("") }
    val password = remember { mutableStateOf("") }
    val repository = LocalAuthRepository.current
    val sessionStore = LocalSessionStore.current
    val viewModel: LoginViewModel = viewModel(factory = LoginViewModelFactory(repository, sessionStore))
    val state by viewModel.state.collectAsState()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(24.dp),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(text = "Sign in")
        Spacer(modifier = Modifier.height(16.dp))
        OutlinedTextField(value = email.value, onValueChange = { email.value = it }, label = { Text("Email") })
        Spacer(modifier = Modifier.height(12.dp))
        OutlinedTextField(value = password.value, onValueChange = { password.value = it }, label = { Text("Password") })
        Spacer(modifier = Modifier.height(24.dp))
        when (val current = state) {
            is LoginUiState.Loading -> Text("Signing in...")
            is LoginUiState.Error -> Text(current.message)
            is LoginUiState.Success -> {
                LaunchedEffect(current.accessToken) {
                    onLoginSuccess()
                }
            }
            LoginUiState.Idle -> Unit
        }
        Button(onClick = { viewModel.signIn(email.value.trim(), password.value) }) {
            Text("Continue")
        }
    }
}
