package com.audiosphere.app.data.database

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import com.audiosphere.app.data.database.dao.PlaylistDao
import com.audiosphere.app.data.database.dao.TrackDao
import com.audiosphere.app.data.database.entities.PlaylistEntity
import com.audiosphere.app.data.database.entities.PlaylistTrackCrossRef
import com.audiosphere.app.data.database.entities.TrackEntity

@Database(
    entities = [TrackEntity::class, PlaylistEntity::class, PlaylistTrackCrossRef::class],
    version = 1,
    exportSchema = false
)
abstract class AppDatabase : RoomDatabase() {
    abstract fun trackDao(): TrackDao
    abstract fun playlistDao(): PlaylistDao

    companion object {
        @Volatile
        private var INSTANCE: AppDatabase? = null

        fun getDatabase(context: Context): AppDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    AppDatabase::class.java,
                    "audiosphere_database"
                ).build()
                INSTANCE = instance
                instance
            }
        }
    }
}
