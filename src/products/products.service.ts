import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './entities/product.entity';
import { SearchProductsDto } from './dto/search-products.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async create(createProductDto: CreateProductDto): Promise<Product> {
    // Regla de Negocio: SKU debe ser único
    const existingProduct = await this.productRepository.findOneBy({
      sku: createProductDto.sku,
    });
    if (existingProduct) {
      throw new ConflictException(`El producto con SKU '${createProductDto.sku}' ya existe.`);
    }

    const newProduct = this.productRepository.create(createProductDto);
    return this.productRepository.save(newProduct);
  }

  async findAll(): Promise<Product[]> {
    return this.productRepository.find();
  }

  async findOne(id: string): Promise<Product> {
    const product = await this.productRepository.findOneBy({ id });
    if (!product) {
      throw new NotFoundException(`Producto con ID '${id}' no encontrado.`);
    }
    return product;
  }

  async update(id: string, updateProductDto: UpdateProductDto): Promise<Product> {
    // Regla de Negocio: Stock no puede ser negativo
    if (typeof updateProductDto.stock !== 'undefined' && updateProductDto.stock < 0) {
      throw new BadRequestException('El stock no puede ser un número negativo.');
    }

    const product = await this.productRepository.preload({
      id,
      ...updateProductDto,
    });

    if (!product) {
      throw new NotFoundException(`Producto con ID '${id}' no encontrado.`);
    }

    return this.productRepository.save(product);
  }

  async remove(id: string): Promise<void> {
    const product = await this.findOne(id);

    // Regla de Negocio: No eliminar si hay stock
    if (product.stock > 0) {
      throw new BadRequestException(
        `No se puede eliminar el producto '${product.nombre}' porque tiene stock (${product.stock}).`,
      );
    }

    const result = await this.productRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Producto con ID '${id}' no encontrado.`);
    }
  }

  // El método de búsqueda avanzada 
  async search(searchProductsDto: SearchProductsDto) {
    const { page = 1, limit = 10, sortBy = 'id', order = 'ASC', filters } = searchProductsDto;

    const queryBuilder = this.productRepository.createQueryBuilder('product');

    // Aplicar filtros si existen
    if (filters) {
      if (filters.nombre) {
        queryBuilder.andWhere('product.nombre ILIKE :nombre', {
          nombre: `%${filters.nombre}%`,
        });
      }
      if (filters.descripcion) {
        queryBuilder.andWhere('product.descripcion ILIKE :descripcion', {
          descripcion: `%${filters.descripcion}%`,
        });
      }
      if (filters.sku) {
        queryBuilder.andWhere('product.sku = :sku', { sku: filters.sku });
      }
    }

    // Aplicar ordenamiento
    queryBuilder.orderBy(`product.${sortBy}`, order);

    // Aplicar paginación
    queryBuilder.skip((page - 1) * limit).take(limit);

    // Obtener resultados y total
    const [data, totalItems] = await queryBuilder.getManyAndCount();

    const totalPages = Math.ceil(totalItems / limit);

    // Devolver respuesta estructurada
    return {
      data,
      currentPage: Number(page),
      totalPages,
      totalItems,
    };
  }
}