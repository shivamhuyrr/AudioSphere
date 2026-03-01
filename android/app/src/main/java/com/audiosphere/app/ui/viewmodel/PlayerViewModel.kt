package com.audiosphere.app.ui.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.audiosphere.app.data.repository.AudioRepository
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

class PlayerViewModel(application: Application) : AndroidViewModel(application) {

    private val repository = AudioRepository(application)

    val isPlaying: StateFlow<Boolean> = repository.isPlaying
    
    val currentTrack: StateFlow<PlaylistItem?> = repository.nowPlaying.map { mediaItem ->
        mediaItem?.let {
            PlaylistItem(
                id = 0, // ID not preserved in MediaItem, would need better mapping in real app
                title = it.mediaMetadata.title?.toString() ?: "Unknown",
                subtitle = it.mediaMetadata.artist?.toString() ?: "Unknown",
                imageUrl = it.mediaMetadata.artworkUri?.toString() ?: "",
                mediaUrl = "" // Not needed for UI display
            )
        }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), null)

    val currentPosition: StateFlow<Long> = repository.currentPosition
    val duration: StateFlow<Long> = repository.duration
    
    val libraryTracks: StateFlow<List<PlaylistItem>> = repository.allTracks.map { entities ->
        entities.map { entity ->
            PlaylistItem(
                id = entity.id.toInt(),
                title = entity.title,
                subtitle = entity.artist,
                imageUrl = entity.albumArtUri,
                mediaUrl = entity.mediaUri
            )
        }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    private val _searchQuery = MutableStateFlow("")
    val searchQuery: StateFlow<String> = _searchQuery.asStateFlow()

    @OptIn(kotlinx.coroutines.ExperimentalCoroutinesApi::class)
    val searchResults: StateFlow<List<PlaylistItem>> = _searchQuery
        .flatMapLatest { query ->
            if (query.isBlank()) {
                kotlinx.coroutines.flow.flowOf(emptyList())
            } else {
                repository.search(query).map { entities ->
                    entities.map { entity ->
                        PlaylistItem(
                            id = entity.id.toInt(),
                            title = entity.title,
                            subtitle = entity.artist,
                            imageUrl = entity.albumArtUri,
                            mediaUrl = entity.mediaUri
                        )
                    }
                }
            }
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    init {
        repository.initializeController {
            // Ready
        }
        refreshLibrary()
    }
    
    fun onSearchQueryChanged(query: String) {
        _searchQuery.value = query
    }
    
    fun refreshLibrary() {
        viewModelScope.launch(Dispatchers.IO) {
            repository.refreshLibrary()
        }
    }

    fun playTrack(item: PlaylistItem) {
        repository.play(item)
    }

    fun togglePlayPause() {
        if (isPlaying.value) {
            repository.pause()
        } else {
            repository.resume() // Use resume instead of play(current) to avoid restart
        }
    }
    
    fun seekTo(position: Long) {
        repository.seekTo(position)
    }
    
    fun skipNext() {
        repository.skipNext()
    }
    
    fun skipPrevious() {
        repository.skipPrevious()
    }

    override fun onCleared() {
        super.onCleared()
        repository.release()
    }
}
