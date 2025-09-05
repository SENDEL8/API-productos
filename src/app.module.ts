import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductsModule } from './products/products.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'Sedenl',
      password: 'po90qw21', 
      database: 'products_db',
      autoLoadEntities: true, // Carga automáticamente las entidades registradas
      synchronize: true, // ¡Solo para desarrollo! Sincroniza el esquema de la BD.
    }),
    ProductsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}