import { Body, Controller, Delete, Get, Param, Post, Query } from '@nestjs/common';
import { WishlistService } from './wishlist.service';

@Controller('wishlist')
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  @Get()
  getWishlist(@Query('userId') userId?: string) {
    return this.wishlistService.getWishlist(userId);
  }

  @Post()
  addToWishlist(@Body() body: Record<string, unknown>) {
    return this.wishlistService.addItem(body);
  }

  @Post('toggle')
  toggleWishlistItem(@Body() body: Record<string, unknown>) {
    return this.wishlistService.toggleItem(body);
  }

  @Delete(':itemId')
  removeFromWishlist(
    @Param('itemId') itemId: string,
    @Query('userId') userId?: string,
  ) {
    return this.wishlistService.removeItem(itemId, userId);
  }

  @Delete()
  clearWishlist(@Query('userId') userId?: string) {
    return this.wishlistService.clearWishlist(userId);
  }
}
