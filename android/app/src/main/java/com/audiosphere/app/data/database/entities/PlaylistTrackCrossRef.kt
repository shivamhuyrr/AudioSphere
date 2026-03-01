package com.audiosphere.app.data.database.entities

import androidx.room.Entity

@Entity(primaryKeys = ["playlistId", "trackId"], tableName = "playlist_track_cross_ref")
data class PlaylistTrackCrossRef(
    val playlistId: Long,
    val trackId: Long
)
