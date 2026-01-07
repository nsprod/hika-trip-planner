import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { TripsModule } from './trips/trips.module';
import { PrismaModule } from './prisma/prisma.module';
import { WeatherModule } from './weather/weather.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    TripsModule,
    WeatherModule,
  ],
})
export class AppModule {}
