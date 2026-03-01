package com.audiosphere.app.data.repository

import android.content.ComponentName
import android.content.Context
import androidx.media3.common.MediaItem
import androidx.media3.common.Player
import androidx.media3.session.MediaController
import androidx.media3.session.SessionToken
import com.audiosphere.app.data.database.AppDatabase
import com.audiosphere.app.data.database.entities.TrackEntity
import com.audiosphere.app.data.source.LocalMediaSource
import com.audiosphere.app.service.AudioPlayerService
import com.audiosphere.app.ui.screens.PlaylistItem
import com.google.common.util.concurrent.ListenableFuture
import com.google.common.util.concurrent.MoreExecutors
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch

class AudioRepository(private val context: Context) {

    private val database = AppDatabase.getDatabase(context)
    private val trackDao = database.trackDao()
    private val localMediaSource = LocalMediaSource(context)

    private var mediaControllerFuture: ListenableFuture<MediaController>? = null
    private var mediaController: MediaController? = null

    private val _isPlaying = MutableStateFlow(false)
    val isPlaying: StateFlow<Boolean> = _isPlaying.asStateFlow()

    private val _currentPosition = MutableStateFlow(0L)
    val currentPosition: StateFlow<Long> = _currentPosition.asStateFlow()

    private val _duration = MutableStateFlow(0L)
    val duration: StateFlow<Long> = _duration.asStateFlow()

    private val _nowPlaying = MutableStateFlow<MediaItem?>(null)
    val nowPlaying: StateFlow<MediaItem?> = _nowPlaying.asStateFlow()

    private val scope = CoroutineScope(Dispatchers.Main + Job())
    private var progressJob: Job? = null
    
    // Library Flows
    val allTracks: Flow<List<TrackEntity>> = trackDao.getAllTracks()

    suspend fun refreshLibrary() {
        val tracks = localMediaSource.getLocalAudioTracks()
        trackDao.insertAll(tracks)
    }

    fun search(query: String): Flow<List<TrackEntity>> {
        return trackDao.searchTracks(query)
    }

    fun initializeController(onReady: () -> Unit) {
        val sessionToken = SessionToken(context, ComponentName(context, AudioPlayerService::class.java))
        mediaControllerFuture = MediaController.Builder(context, sessionToken).buildAsync()
        mediaControllerFuture?.addListener({
            mediaController = mediaControllerFuture?.get()
            setupPlayerListener()
            startProgressUpdate()
            onReady()
        }, MoreExecutors.directExecutor())
    }

    private fun setupPlayerListener() {
        mediaController?.addListener(object : Player.Listener {
            override fun onIsPlayingChanged(isPlaying: Boolean) {
                _isPlaying.value = isPlaying
                if (isPlaying) startProgressUpdate() else stopProgressUpdate()
            }

            override fun onMediaItemTransition(mediaItem: MediaItem?, reason: Int) {
                _nowPlaying.value = mediaItem
                _duration.value = mediaController?.duration ?: 0L
            }

            override fun onPlaybackStateChanged(playbackState: Int) {
                if (playbackState == Player.STATE_READY) {
                    _duration.value = mediaController?.duration ?: 0L
                }
            }
        })
    }

    private fun startProgressUpdate() {
        if (progressJob?.isActive == true) return
        progressJob = scope.launch {
            while (isActive) {
                if (mediaController?.isPlaying == true) {
                    _currentPosition.value = mediaController?.currentPosition ?: 0L
                }
                delay(500)
            }
        }
    }

    private fun stopProgressUpdate() {
        progressJob?.cancel()
        progressJob = null
    }

    fun play(item: PlaylistItem) {
        startPlayback(item.mediaUrl, item.title, item.subtitle, item.imageUrl)
    }
    
    fun play(track: TrackEntity) {
        startPlayback(track.mediaUri, track.title, track.artist, track.albumArtUri)
    }

    private fun startPlayback(uri: String, title: String, artist: String, artworkUri: String) {
        mediaController?.let { controller ->
            val mediaItem = MediaItem.Builder()
                .setUri(uri)
                .setMediaMetadata(
                    androidx.media3.common.MediaMetadata.Builder()
                        .setTitle(title)
                        .setArtist(artist)
                        .setArtworkUri(android.net.Uri.parse(artworkUri.ifEmpty { "https://via.placeholder.com/300" }))
                        .build()
                )
                .build()
            
            controller.setMediaItem(mediaItem)
            controller.prepare()
            controller.play()
        }
    }
    
    fun resume() {
        mediaController?.play()
    }

    fun pause() {
        mediaController?.pause()
    }
    
    fun seekTo(position: Long) {
        mediaController?.seekTo(position)
    }
    
    fun skipNext() {
        if (mediaController?.hasNextMediaItem() == true) {
             mediaController?.seekToNextMediaItem()
        }
    }

    fun skipPrevious() {
         if (mediaController?.hasPreviousMediaItem() == true) {
             mediaController?.seekToPreviousMediaItem()
         } else {
             mediaController?.seekTo(0)
         }
    }

    fun release() {
        mediaControllerFuture?.let { MediaController.releaseFuture(it) }
        scope.launch { stopProgressUpdate() }
    }
}
