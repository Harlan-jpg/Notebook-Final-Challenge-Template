import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { FirebaseModule } from './firebase/firebase.module.js';
import { NotesModule } from './notes/notes.module.js';

@Module({
  imports: [
    // forRootAsync reads MONGODB_URI when the app starts (after main.ts has
    // loaded .env), not when this file is imported.
    MongooseModule.forRootAsync({
      useFactory: () => {
        const uri = process.env.MONGODB_URI;
        if (!uri) {
          throw new Error('MONGODB_URI is not set. Add it to notebook-nest/.env (see .env.example).');
        }
        return { uri };
      },
    }),
    FirebaseModule,
    AuthModule,
    NotesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
