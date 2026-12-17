import { CartProps } from "@/types/CartProps";
import { EventEmitter } from "events";

export class CartService extends EventEmitter {

  static itemsList: CartProps[] = [];
  static event: EventEmitter = new EventEmitter();



  // Toggle Update will add item if not in cart and remove item if already present
  static toggleUpdateCartItem(itemId: number, name: string, image: string): CartProps[] {
    if (this.containsItem(itemId)) {
      this.itemsList = this.itemsList.filter(item => item.itemId !== itemId);
      this.event.emit('itemRemoved', itemId); // Emit event when item is removed
    } else {
      const cartItem = new CartProps();
      cartItem.itemId = itemId;
      cartItem.serviceName = name;
      cartItem.image = image;
      this.itemsList.push(cartItem);
      this.event.emit('itemAdded', cartItem); // Emit event when item is added
    }

    console.log(`Service Id List Length: ${this.itemsList.length}`);
    this.event.emit('cartUpdated', this.itemsList.length); // Emit event when cart is updated

    return this.itemsList;
  }

  static getCartItems(): CartProps[] {
    return this.itemsList;
  }

  static clearCart(): CartProps[] {
    this.itemsList = [];
    this.event.emit('cartCleared'); // Emit event when cart is cleared
    return this.itemsList;
  }

  static containsItem(itemId: number): boolean {
    return this.itemsList.some(item => item.itemId === itemId);
  }

  static hasItems(): boolean {
    return this.itemsList.length > 0;
  }
}
