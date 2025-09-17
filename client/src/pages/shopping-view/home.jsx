import { Button } from "@/components/ui/button";
import bannerOne from "../../assets/banner-1.webp";
import bannerTwo from "../../assets/banner-2.webp";
import bannerThree from "../../assets/banner-3.webp";
import {
  Airplay,
  BabyIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloudLightning,
  Heater,
  Images,
  Shirt,
  ShirtIcon,
  ShoppingBasket,
  UmbrellaIcon,
  WashingMachine,
  WatchIcon,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchAllFilteredProducts,
  fetchProductDetails,
} from "@/store/shop/products-slice";
import ShoppingProductTile from "@/components/shopping-view/product-tile";
import { useNavigate } from "react-router-dom";
import { addToCart, fetchCartItems } from "@/store/shop/cart-slice";
import { useToast } from "@/components/ui/use-toast";
import ProductDetailsDialog from "@/components/shopping-view/product-details";
import { getFeatureImages } from "@/store/common-slice";

// High-quality fashion banner images with different themes
const fashionBannerImages = [
  {
    id: 1,
    image: "https://images.unsplash.com/photo-1560769629-975ec94e6a86?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1920&q=80",
    title: "Men's Fashion Collection"
  },
  {
    id: 2,
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1920&q=80",
    title: "Women's Elegance"
  },
  {
    id: 3,
    image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1920&q=80",
    title: "Premium Accessories"
  },
  {
    id: 4,
    image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1920&q=80",
    title: "Summer Trends 2024"
  }
];

// Alternative banner images if above don't work
const backupBannerImages = [
  {
    id: 1,
    image: "https://images.unsplash.com/photo-1445205170230-053b83016050?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80",
    title: "Fashion Forward"
  },
  {
    id: 2,
    image: "https://images.unsplash.com/photo-1472851294608-062f824d29cc?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80",
    title: "Style Revolution"
  },
  {
    id: 3,
    image: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80",
    title: "Wardrobe Essentials"
  }
];

// Local fallback using your imported images
const localBannerImages = [
  {
    id: 1,
    image: bannerOne,
    title: "Exclusive Collection"
  },
  {
    id: 2,
    image: bannerTwo,
    title: "Latest Arrivals"
  },
  {
    id: 3,
    image: bannerThree,
    title: "Trending Now"
  }
];

const categoriesWithIcon = [
  { id: "men", label: "Men", icon: ShirtIcon },
  { id: "women", label: "Women", icon: CloudLightning },
  { id: "kids", label: "Kids", icon: BabyIcon },
  { id: "accessories", label: "Accessories", icon: WatchIcon },
  { id: "footwear", label: "Footwear", icon: UmbrellaIcon },
];

const brandsWithIcon = [
  { id: "nike", label: "Nike", icon: Shirt },
  { id: "adidas", label: "Adidas", icon: WashingMachine },
  { id: "puma", label: "Puma", icon: ShoppingBasket },
  { id: "levi", label: "Levi's", icon: Airplay },
  { id: "zara", label: "Zara", icon: Images },
  { id: "h&m", label: "H&M", icon: Heater },
];

function ShoppingHome() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [imageLoadErrors, setImageLoadErrors] = useState({});
  const { productList, productDetails } = useSelector(
    (state) => state.shopProducts
  );
  const { featureImageList } = useSelector((state) => state.commonFeature);

  const [openDetailsDialog, setOpenDetailsDialog] = useState(false);

  const { user } = useSelector((state) => state.auth);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Smart image selection with multiple fallbacks
  const getDisplayImages = () => {
    // First, try Redux images if available and valid
    if (featureImageList && featureImageList.length > 0) {
      // Check if Redux images have different URLs (not all the same)
      const uniqueImages = [...new Set(featureImageList.map(img => img.image))];
      if (uniqueImages.length > 1) {
        console.log('Using Redux images - they are unique');
        return featureImageList;
      } else {
        console.log('Redux images are all the same, using fallback');
      }
    }
    
    // Fallback to fashion images
    console.log('Using fashion banner images');
    return fashionBannerImages;
  };

  const displayImages = getDisplayImages();

  // Handle image load errors
  const handleImageError = (imageId, imageSrc) => {
    console.log(`Image failed to load: ${imageSrc}`);
    setImageLoadErrors(prev => ({
      ...prev,
      [imageId]: true
    }));
  };

  const handleImageLoad = (imageId, imageSrc) => {
    console.log(`Image loaded successfully: ${imageSrc}`);
    setImageLoadErrors(prev => ({
      ...prev,
      [imageId]: false
    }));
  };

  // Debug logging
  useEffect(() => {
    console.log('=== BANNER DEBUG INFO ===');
    console.log('featureImageList:', featureImageList);
    console.log('featureImageList length:', featureImageList?.length);
    console.log('displayImages:', displayImages);
    console.log('displayImages length:', displayImages?.length);
    
    if (featureImageList && featureImageList.length > 0) {
      featureImageList.forEach((img, index) => {
        console.log(`Redux Image ${index}:`, img);
        console.log(`Redux Image URL ${index}:`, img?.image);
      });
      
      // Check for duplicate images
      const imageUrls = featureImageList.map(img => img.image);
      const uniqueUrls = [...new Set(imageUrls)];
      console.log('Total images:', imageUrls.length);
      console.log('Unique images:', uniqueUrls.length);
      
      if (uniqueUrls.length < imageUrls.length) {
        console.warn('⚠️ DUPLICATE IMAGES DETECTED! All banners are showing the same image.');
        console.log('Duplicate URLs found:', imageUrls);
      }
    }
  }, [featureImageList, displayImages]);

  function handleNavigateToListingPage(getCurrentItem, section) {
    sessionStorage.removeItem("filters");
    const currentFilter = {
      [section]: [getCurrentItem.id],
    };

    sessionStorage.setItem("filters", JSON.stringify(currentFilter));
    navigate(`/shop/listing`);
  }

  function handleGetProductDetails(getCurrentProductId) {
    dispatch(fetchProductDetails(getCurrentProductId));
  }

  function handleAddtoCart(getCurrentProductId) {
    dispatch(
      addToCart({
        userId: user?.id,
        productId: getCurrentProductId,
        quantity: 1,
      })
    ).then((data) => {
      if (data?.payload?.success) {
        dispatch(fetchCartItems(user?.id));
        toast({
          title: "Product is added to cart",
        });
      }
    });
  }

  useEffect(() => {
    if (productDetails !== null) setOpenDetailsDialog(true);
  }, [productDetails]);

  // Auto-slide functionality
  useEffect(() => {
    if (displayImages && displayImages.length > 0) {
      const timer = setInterval(() => {
        setCurrentSlide((prevSlide) => (prevSlide + 1) % displayImages.length);
      }, 5000); // Changed to 5 seconds for better UX

      return () => clearInterval(timer);
    }
  }, [displayImages]);

  useEffect(() => {
    dispatch(
      fetchAllFilteredProducts({
        filterParams: {},
        sortParams: "price-lowtohigh",
      })
    );
  }, [dispatch]);

  useEffect(() => {
    console.log('Dispatching getFeatureImages...');
    dispatch(getFeatureImages())
      .then((result) => {
        console.log('getFeatureImages success:', result);
      })
      .catch((error) => {
        console.log('getFeatureImages error:', error);
      });
  }, [dispatch]);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Enhanced Banner Section with Multiple Images */}
      <div className="relative w-full h-[600px] overflow-hidden bg-gradient-to-r from-slate-900 to-slate-700">
        {displayImages && displayImages.length > 0 ? (
          <>
            {displayImages.map((slide, index) => (
              <div
                key={slide.id || index}
                className={`${
                  index === currentSlide ? "opacity-100" : "opacity-0"
                } absolute inset-0 transition-all duration-1000 ease-in-out transform ${
                  index === currentSlide ? "scale-100" : "scale-105"
                }`}
              >
                {!imageLoadErrors[slide.id] && (
                  <img
                    src={slide?.image}
                    alt={slide?.title || `Banner ${index + 1}`}
                    className="w-full h-full object-cover"
                    onError={() => handleImageError(slide.id, slide?.image)}
                    onLoad={() => handleImageLoad(slide.id, slide?.image)}
                  />
                )}
                
                {/* Gradient overlay for better text readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                
                {/* Dynamic content overlay */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center text-white max-w-4xl px-4">
                    <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 drop-shadow-lg">
                      {slide?.title || "Welcome to Our Store"}
                    </h1>
                    <p className="text-lg md:text-xl lg:text-2xl mb-8 opacity-90 max-w-2xl mx-auto">
                      {index === 0 && "Discover the latest trends in men's fashion and accessories"}
                      {index === 1 && "Elegant women's collection for every occasion"}
                      {index === 2 && "Premium accessories to complete your look"}
                      {index === 3 && "Summer's hottest styles and must-have pieces"}
                      {!slide?.title && "Discover the latest fashion trends and amazing deals"}
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                      <Button 
                        size="lg"
                        className="bg-white text-black hover:bg-gray-100 px-8 py-4 text-lg font-semibold rounded-full transition-all hover:scale-105"
                        onClick={() => navigate('/shop/listing')}
                      >
                        Shop Now
                      </Button>
                      <Button 
                        size="lg"
                        variant="outline"
                        className="border-2 border-white text-white hover:bg-white hover:text-black px-8 py-4 text-lg font-semibold rounded-full transition-all hover:scale-105"
                        onClick={() => {
                          const category = index === 0 ? 'men' : index === 1 ? 'women' : 'accessories';
                          handleNavigateToListingPage({id: category}, 'category');
                        }}
                      >
                        Explore Collection
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Navigation Buttons */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() =>
                setCurrentSlide(
                  (prevSlide) =>
                    (prevSlide - 1 + displayImages.length) % displayImages.length
                )
              }
              className="absolute top-1/2 left-4 transform -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white backdrop-blur-sm rounded-full w-12 h-12 z-20 transition-all hover:scale-110"
            >
              <ChevronLeftIcon className="w-6 h-6" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() =>
                setCurrentSlide(
                  (prevSlide) => (prevSlide + 1) % displayImages.length
                )
              }
              className="absolute top-1/2 right-4 transform -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white backdrop-blur-sm rounded-full w-12 h-12 z-20 transition-all hover:scale-110"
            >
              <ChevronRightIcon className="w-6 h-6" />
            </Button>

            {/* Slide Indicators */}
            <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex space-x-3 z-20">
              {displayImages.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`transition-all duration-300 rounded-full ${
                    index === currentSlide 
                      ? "w-8 h-3 bg-white" 
                      : "w-3 h-3 bg-white/50 hover:bg-white/70"
                  }`}
                />
              ))}
            </div>

            {/* Progress bar */}
            <div className="absolute bottom-0 left-0 w-full h-1 bg-white/20">
              <div 
                className="h-full bg-white transition-all duration-5000 ease-linear"
                style={{ width: `${((currentSlide + 1) / displayImages.length) * 100}%` }}
              />
            </div>
          </>
        ) : (
          /* Enhanced fallback banner */
          <div className="w-full h-full bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 flex items-center justify-center">
            <div className="text-center text-white max-w-4xl px-4">
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 drop-shadow-lg">
                Welcome to Our Store
              </h1>
              <p className="text-lg md:text-xl lg:text-2xl mb-8 opacity-90">
                Discover amazing products at unbeatable prices
              </p>
              <Button 
                size="lg"
                className="bg-white text-purple-600 hover:bg-gray-100 px-8 py-4 text-lg font-semibold rounded-full transition-all hover:scale-105"
                onClick={() => navigate('/shop/listing')}
              >
                Start Shopping
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Shop by Category Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-gray-800">
            Shop by Category
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {categoriesWithIcon.map((categoryItem) => (
              <Card
                key={categoryItem.id}
                onClick={() =>
                  handleNavigateToListingPage(categoryItem, "category")
                }
                className="cursor-pointer hover:shadow-xl transition-all duration-300 hover:scale-105 bg-white border-0 shadow-md"
              >
                <CardContent className="flex flex-col items-center justify-center p-8">
                  <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-4 rounded-full mb-4">
                    <categoryItem.icon className="w-8 h-8 text-white" />
                  </div>
                  <span className="font-semibold text-gray-800 text-lg">{categoryItem.label}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Shop by Brand Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-gray-800">
            Shop by Brand
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {brandsWithIcon.map((brandItem) => (
              <Card
                key={brandItem.id}
                onClick={() => handleNavigateToListingPage(brandItem, "brand")}
                className="cursor-pointer hover:shadow-xl transition-all duration-300 hover:scale-105 bg-gray-50 border-0 shadow-md"
              >
                <CardContent className="flex flex-col items-center justify-center p-6">
                  <div className="bg-gradient-to-br from-green-500 to-blue-600 p-3 rounded-full mb-3">
                    <brandItem.icon className="w-6 h-6 text-white" />
                  </div>
                  <span className="font-semibold text-gray-800 text-sm">{brandItem.label}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Products Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-gray-800">
            Featured Products
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {productList && productList.length > 0
              ? productList.slice(0, 8).map((productItem) => (
                  <div key={productItem.id} className="transform hover:scale-105 transition-all duration-300">
                    <ShoppingProductTile
                      handleGetProductDetails={handleGetProductDetails}
                      product={productItem}
                      handleAddtoCart={handleAddtoCart}
                    />
                  </div>
                ))
              : (
                <div className="col-span-full text-center py-16">
                  <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-500 text-lg">Loading amazing products...</p>
                </div>
              )}
          </div>
          
          {productList && productList.length > 8 && (
            <div className="text-center mt-12">
              <Button 
                size="lg"
                onClick={() => navigate('/shop/listing')}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 rounded-full font-semibold transition-all hover:scale-105"
              >
                View All Products
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Product Details Dialog */}
      <ProductDetailsDialog
        open={openDetailsDialog}
        setOpen={setOpenDetailsDialog}
        productDetails={productDetails}
      />
    </div>
  );
}

export default ShoppingHome;