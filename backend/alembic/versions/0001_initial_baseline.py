"""Initial full baseline schema

Revision ID: 0001_initial_baseline
Revises: 
Create Date: 2026-11-29 11:45:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = '0001_initial_baseline'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

def upgrade() -> None:
    # 1. Users
    op.create_table(
        'users',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('full_name', sa.String(), nullable=False),
        sa.Column('email', sa.String(), nullable=False),
        sa.Column('hashed_password', sa.String(), nullable=False),
        sa.Column('role', sa.String(), nullable=False, server_default='customer'),
        sa.Column('phone', sa.String(), nullable=True),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default=sa.text('1')),
        sa.Column('created_at', sa.DateTime(), nullable=True),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_users_id', 'users', ['id'])
    op.create_index('ix_users_email', 'users', ['email'], unique=True)
    op.create_index('ix_users_phone', 'users', ['phone'])

    # 2. Sellers
    op.create_table(
        'sellers',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('brand_name', sa.String(), nullable=False),
        sa.Column('slug', sa.String(), nullable=False),
        sa.Column('tagline', sa.String(), nullable=True),
        sa.Column('bio', sa.Text(), nullable=True),
        sa.Column('story', sa.Text(), nullable=True),
        sa.Column('profile_image', sa.String(), nullable=True),
        sa.Column('banner_image', sa.String(), nullable=True),
        sa.Column('whatsapp_number', sa.String(), nullable=False),
        sa.Column('fssai_number', sa.String(), nullable=True),
        sa.Column('fssai_status', sa.String(), nullable=False, server_default='NOT_SUBMITTED'),
        sa.Column('fssai_document_url', sa.String(), nullable=True),
        sa.Column('approval_status', sa.String(), nullable=False, server_default='APPROVED'),
        sa.Column('is_verified_by_yummora', sa.Boolean(), nullable=False, server_default=sa.text('0')),
        sa.Column('verification_notes', sa.String(), nullable=True),
        sa.Column('state', sa.String(), nullable=False),
        sa.Column('district', sa.String(), nullable=False),
        sa.Column('city', sa.String(), nullable=False),
        sa.Column('locality', sa.String(), nullable=True),
        sa.Column('pincode', sa.String(), nullable=False),
        sa.Column('address_line', sa.String(), nullable=True),
        sa.Column('ships_pan_india', sa.Boolean(), nullable=False, server_default=sa.text('1')),
        sa.Column('local_pickup_available', sa.Boolean(), nullable=False, server_default=sa.text('1')),
        sa.Column('city_delivery_available', sa.Boolean(), nullable=False, server_default=sa.text('1')),
        sa.Column('service_radius_km', sa.Integer(), nullable=False, server_default='15'),
        sa.Column('rating', sa.Float(), nullable=False, server_default='5.0'),
        sa.Column('review_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('views_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('inquiries_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('created_at', sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], name='fk_sellers_user_id'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('user_id')
    )
    op.create_index('ix_sellers_id', 'sellers', ['id'])
    op.create_index('ix_sellers_brand_name', 'sellers', ['brand_name'])
    op.create_index('ix_sellers_slug', 'sellers', ['slug'], unique=True)
    op.create_index('ix_sellers_state', 'sellers', ['state'])
    op.create_index('ix_sellers_district', 'sellers', ['district'])
    op.create_index('ix_sellers_city', 'sellers', ['city'])
    op.create_index('ix_sellers_pincode', 'sellers', ['pincode'])

    # 3. Categories
    op.create_table(
        'categories',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('name', sa.String(), nullable=False),
        sa.Column('slug', sa.String(), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('image_url', sa.String(), nullable=True),
        sa.Column('icon_name', sa.String(), nullable=True),
        sa.Column('parent_id', sa.Integer(), nullable=True),
        sa.ForeignKeyConstraint(['parent_id'], ['categories.id'], name='fk_categories_parent_id'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_categories_id', 'categories', ['id'])
    op.create_index('ix_categories_name', 'categories', ['name'], unique=True)
    op.create_index('ix_categories_slug', 'categories', ['slug'], unique=True)

    # 4. Products
    op.create_table(
        'products',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('seller_id', sa.Integer(), nullable=False),
        sa.Column('category_id', sa.Integer(), nullable=False),
        sa.Column('title', sa.String(), nullable=False),
        sa.Column('slug', sa.String(), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('price', sa.Float(), nullable=False),
        sa.Column('discount_price', sa.Float(), nullable=True),
        sa.Column('unit', sa.String(), nullable=False),
        sa.Column('images', sa.Text(), nullable=False),
        sa.Column('ingredients', sa.Text(), nullable=False),
        sa.Column('allergens', sa.String(), nullable=True),
        sa.Column('dietary_type', sa.String(), nullable=False, server_default='VEG'),
        sa.Column('cuisine', sa.String(), nullable=False),
        sa.Column('prep_time_hours', sa.Integer(), nullable=False, server_default='24'),
        sa.Column('shelf_life_days', sa.Integer(), nullable=False, server_default='30'),
        sa.Column('storage_instructions', sa.String(), nullable=True),
        sa.Column('availability_status', sa.String(), nullable=False, server_default='MADE_TO_ORDER'),
        sa.Column('preorder_available', sa.Boolean(), nullable=False, server_default=sa.text('0')),
        sa.Column('preorder_lead_days', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('ships_pan_india', sa.Boolean(), nullable=False, server_default=sa.text('1')),
        sa.Column('local_pickup_only', sa.Boolean(), nullable=False, server_default=sa.text('0')),
        sa.Column('city_delivery_available', sa.Boolean(), nullable=False, server_default=sa.text('1')),
        sa.Column('service_areas', sa.String(), nullable=True),
        sa.Column('location', sa.String(), nullable=True),
        sa.Column('is_featured', sa.Boolean(), nullable=False, server_default=sa.text('0')),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default=sa.text('1')),
        sa.Column('rating', sa.Float(), nullable=False, server_default='5.0'),
        sa.Column('review_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('views_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('orders_inquiry_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('created_at', sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(['category_id'], ['categories.id'], name='fk_products_category_id'),
        sa.ForeignKeyConstraint(['seller_id'], ['sellers.id'], name='fk_products_seller_id'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_products_id', 'products', ['id'])
    op.create_index('ix_products_title', 'products', ['title'])
    op.create_index('ix_products_slug', 'products', ['slug'], unique=True)
    op.create_index('ix_products_cuisine', 'products', ['cuisine'])
    op.create_index('ix_products_dietary_type', 'products', ['dietary_type'])
    op.create_index('ix_products_availability_status', 'products', ['availability_status'])
    op.create_index('ix_products_is_featured', 'products', ['is_featured'])

    # 5. Reviews
    op.create_table(
        'reviews',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=True),
        sa.Column('product_id', sa.Integer(), nullable=False),
        sa.Column('seller_id', sa.Integer(), nullable=True),
        sa.Column('user_name', sa.String(), nullable=False),
        sa.Column('user_city', sa.String(), nullable=True),
        sa.Column('rating', sa.Float(), nullable=False),
        sa.Column('comment', sa.Text(), nullable=False),
        sa.Column('is_verified_purchase', sa.Boolean(), nullable=False, server_default=sa.text('1')),
        sa.Column('moderation_status', sa.String(), nullable=False, server_default='APPROVED'),
        sa.Column('created_at', sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(['product_id'], ['products.id'], name='fk_reviews_product_id'),
        sa.ForeignKeyConstraint(['seller_id'], ['sellers.id'], name='fk_reviews_seller_id'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], name='fk_reviews_user_id'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_reviews_id', 'reviews', ['id'])

    # 6. Wishlists
    op.create_table(
        'wishlists',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('product_id', sa.Integer(), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(['product_id'], ['products.id'], name='fk_wishlists_product_id'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], name='fk_wishlists_user_id'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('user_id', 'product_id', name='uq_user_product_wishlist')
    )
    op.create_index('ix_wishlists_id', 'wishlists', ['id'])

    # 7. Analytics Events
    op.create_table(
        'analytics_events',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('event_type', sa.String(), nullable=False),
        sa.Column('product_id', sa.Integer(), nullable=True),
        sa.Column('seller_id', sa.Integer(), nullable=True),
        sa.Column('user_id', sa.Integer(), nullable=True),
        sa.Column('extra_data', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(['product_id'], ['products.id'], name='fk_analytics_product_id'),
        sa.ForeignKeyConstraint(['seller_id'], ['sellers.id'], name='fk_analytics_seller_id'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], name='fk_analytics_user_id'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_analytics_events_id', 'analytics_events', ['id'])
    op.create_index('ix_analytics_events_event_type', 'analytics_events', ['event_type'])
    op.create_index('ix_analytics_events_created_at', 'analytics_events', ['created_at'])

def downgrade() -> None:
    op.drop_table('analytics_events')
    op.drop_table('wishlists')
    op.drop_table('reviews')
    op.drop_table('products')
    op.drop_table('categories')
    op.drop_table('sellers')
    op.drop_table('users')
