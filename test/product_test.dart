import 'package:flutter_test/flutter_test.dart';
import 'package:shopping_list_app/models/product.dart';

void main() {
  group('Product Model', () {
    test('fromJson creates Product with correct values', () {
      final json = {
        'id': 1,
        'name': 'iPhone',
        'category': 'Electronics',
        'imagePath': 'assets/images/product_1.jpeg',
        'description': 'Smartphone',
        'price': 15000000.0,
        'quantity': 10,
      };

      final product = Product.fromJson(json);

      expect(product.id, 1);
      expect(product.name, 'iPhone');
      expect(product.category, 'Electronics');
      expect(product.price, 15000000.0);
      expect(product.quantity, 10);
    });

    test('toJson returns correct map', () {
      final product = Product(
        id: 1,
        name: 'iPhone',
        category: 'Electronics',
        imagePath: 'assets/images/product_1.jpeg',
        description: 'Smartphone',
        price: 15000000.0,
        quantity: 10,
      );

      final json = product.toJson();

      expect(json['id'], 1);
      expect(json['name'], 'iPhone');
      expect(json['category'], 'Electronics');
      expect(json['price'], 15000000.0);
      expect(json['quantity'], 10);
    });
  });
}
