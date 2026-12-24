import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { GemstonesController } from './gemstones/gemstones.controller';
import { GemstonesService } from './gemstones/gemstones.service';
import { WishlistController } from './wishlist/wishlist.controller';
import { WishlistService } from './wishlist/wishlist.service';

@Module({
  imports: [],
  controllers: [AppController, GemstonesController, WishlistController],
  providers: [GemstonesService, WishlistService],
})
export class AppModule {}
