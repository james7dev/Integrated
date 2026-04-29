import productReducer, {
  setProductList,
  resetProductList,
  addProductList,
  setProductDetail,
  resetProductDetail,
  Product
} from "../productSlice";

describe("productSlice", () => {
  const initialState = {
    productList: [],
    productDetail: undefined
  };

  const mockProduct: Product = {
    id: "1",
    name: "Test Product"
  };

  const mockProducts: Product[] = [
    { id: "1", name: "Product 1" },
    { id: "2", name: "Product 2" }
  ];

  describe("setProductList", () => {
    it("should set product list", () => {
      const nextState = productReducer(
        initialState,
        setProductList(mockProducts)
      );
      expect(nextState.productList).toEqual(mockProducts);
    });

    it("should replace existing product list", () => {
      const stateWithProducts = { ...initialState, productList: mockProducts };
      const newProducts: Product[] = [{ id: "3", name: "Product 3" }];
      const nextState = productReducer(
        stateWithProducts,
        setProductList(newProducts)
      );
      expect(nextState.productList).toEqual(newProducts);
    });
  });

  describe("resetProductList", () => {
    it("should reset product list to empty", () => {
      const stateWithProducts = { ...initialState, productList: mockProducts };
      const nextState = productReducer(stateWithProducts, resetProductList());
      expect(nextState.productList).toEqual([]);
    });
  });

  describe("addProductList", () => {
    it("should add products to existing list", () => {
      const existingProducts: Product[] = [{ id: "1", name: "Product 1" }];
      const stateWithProducts = {
        ...initialState,
        productList: existingProducts
      };
      const newProducts: Product[] = [{ id: "2", name: "Product 2" }];
      const nextState = productReducer(
        stateWithProducts,
        addProductList(newProducts)
      );
      expect(nextState.productList).toHaveLength(2);
      expect(nextState.productList).toContainEqual(existingProducts[0]);
      expect(nextState.productList).toContainEqual(newProducts[0]);
    });

    it("should add to empty list", () => {
      const nextState = productReducer(
        initialState,
        addProductList(mockProducts)
      );
      expect(nextState.productList).toEqual(mockProducts);
    });
  });

  describe("setProductDetail", () => {
    it("should set product detail", () => {
      const nextState = productReducer(
        initialState,
        setProductDetail(mockProduct)
      );
      expect(nextState.productDetail).toEqual(mockProduct);
    });

    it("should replace existing product detail", () => {
      const existingProduct: Product = { id: "0", name: "Old Product" };
      const stateWithDetail = {
        ...initialState,
        productDetail: existingProduct
      };
      const nextState = productReducer(
        stateWithDetail,
        setProductDetail(mockProduct)
      );
      expect(nextState.productDetail).toEqual(mockProduct);
    });
  });

  describe("resetProductDetail", () => {
    it("should reset product detail to undefined", () => {
      const stateWithDetail = { ...initialState, productDetail: mockProduct };
      const nextState = productReducer(stateWithDetail, resetProductDetail());
      expect(nextState.productDetail).toBeUndefined();
    });
  });
});
