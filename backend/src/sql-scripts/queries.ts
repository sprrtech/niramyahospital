export const WAREHOUSE_QUERIES = {
    DELETE_WAREHOUSE_QUERY: 'DELETE FROM tbl_warehouse WHERE id=$1',
    FETCH_WAREHOUSE_QUERY: 'SELECT * FROM tbl_warehouse',
    UPDATE_WAREHOUSE_QUERY: 'UPDATE tbl_warehouse SET name = $1, code_name = $2, phone = $3, address1 = $4, address2 = $5, city = $6, state = $7, country = $8, zip = $9 WHERE id = $10'
}

export const PRODUCT_QUERIES = {
    DELETE_PRODUCT_QUERY: 'DELETE FROM tbl_product WHERE id=$1',
    FETCH_PRODUCT_QUERY: 'SELECT * FROM tbl_product',
    UPDATE_PRODUCT_QUERY: 'UPDATE tbl_product SET name = $1, price = $2, discount = $3, sellPrice = $4, quantified = $5, description = $6, productImageUrls = $7, varients = $8, categoryId = $9, subCategoryId = $10, unitWeight = $11, unitPrice = $12 WHERE productId = $13'
}

export const DISTRIBUTOR_QUERIES = {
    DELETE_PRODUCT_QUERY: 'DELETE FROM tbl_product WHERE id=$1',
    FETCH_PRODUCT_QUERY: 'SELECT * FROM tbl_product',
    UPDATE_DISTRIBUTOR_QUERY: 'UPDATE tbl_product SET name = $1, price = $2, discount = $3, sellPrice = $4, quantified = $5, description = $6, productImageUrls = $7, varients = $8, categoryId = $9, subCategoryId = $10, unitWeight = $11, unitPrice = $12 WHERE distributorId = $13'
}

export const USER_QUERIES = {
    DELETE_PRODUCT_QUERY: 'DELETE FROM tbl_product WHERE id=$1',
    FETCH_PRODUCT_QUERY: 'SELECT * FROM tbl_product',
    UPDATE_USER_QUERY: 'UPDATE tbl_user SET firstname=$1, lastname=$2, password=$3, is_active=$4 WHERE user_id=$5'
}

export const CATEGORY_QUERIES = {
    DELETE: 'DELETE FROM tbl_product WHERE id=$1',
    FETCH: 'SELECT * FROM tbl_product',
    UPDATE: 'UPDATE tbl_category SET category_name = $1, thumbnail = $2, description = $3 WHERE category_id = $4'
}

export const SUB_CATEGORY_QUERIES = {
    DELETE: 'DELETE FROM tbl_product WHERE id=$1',
    FETCH: 'SELECT * FROM tbl_product',
    UPDATE: 'UPDATE tbl_subcategory SET subcategory_name = $1, thumbnail = $2, description = $3, category_id= $4 WHERE subcategory_id = $5'
}
