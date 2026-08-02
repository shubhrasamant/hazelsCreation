import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { SharedService } from '../services/shared.service';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {
  featuredData: any = [];
  allProductsData: any = [];
  singlePageProducts = [];
  searchText = '';
  selectedPriceFilter = 'all';
  pageSize = 12;

  priceFilters = [
    { label: 'All prices', value: 'all' },
    { label: 'Under Rs. 100', value: 'under100' },
    { label: 'Rs. 100 - Rs. 499', value: '100to499' },
    { label: 'Rs. 500 - Rs. 999', value: '500to999' },
    { label: 'Rs. 1000+', value: '1000plus' }
  ];

  constructor(
    private http: HttpClient,
    private sharedService: SharedService
  ) { }

  ngOnInit(): void {
    this.http.get('../../assets/json/featured.json').subscribe((response) => {
      this.featuredData = response;

      // Apply sorting here
      this.featuredData = this.sortProducts(this.featuredData);

      this.allProductsData = this.featuredData;
      this.singlePageProducts = this.allProductsData.slice(0, this.pageSize);

      this.sharedService.setFeaturedProducts(this.featuredData);
    }, error => {
      console.log("Came in to error", error);
    });
  }

  // Sorting logic
  sortProducts(products: any[]) {
    return products.slice().sort((a, b) => {
      const getPriority = (item) => {
        // 1 = Normal products (show first)
        if (!item.soldOut && !item.arrivingSoon) return 1;

        // 2 = Arriving Soon
        if (!item.soldOut && item.arrivingSoon) return 2;

        // 3 = Sold Out (show last)
        if (item.soldOut) return 3;

        return 4;
      };

      const priorityA = getPriority(a);
      const priorityB = getPriority(b);

      // First sort by status priority
      if (priorityA !== priorityB) {
        return priorityA - priorityB;
      }

      // Then sort by lower price first
      const priceA = a.afterDiscountPrice > 0 ? a.afterDiscountPrice : a.price;
      const priceB = b.afterDiscountPrice > 0 ? b.afterDiscountPrice : b.price;

      return priceA - priceB;
    });
  }

  onSearchChange(value: string) {
    this.searchText = value;
    this.applyFilters();
  }

  onPriceFilterChange(value: string) {
    this.selectedPriceFilter = value;
    this.applyFilters();
  }

  clearFilters() {
    this.searchText = '';
    this.selectedPriceFilter = 'all';
    this.applyFilters();
  }

  applyFilters() {
    const searchValue = this.searchText.trim().toLowerCase();

    const filteredProducts = this.featuredData.filter((item: any) => {
      const name = (item.productName || '').toLowerCase();
      const description = (item.productDesc || '').toLowerCase();
      const matchesSearch = !searchValue || name.indexOf(searchValue) !== -1 || description.indexOf(searchValue) !== -1;
      const matchesPrice = this.isInSelectedPriceRange(item);

      return matchesSearch && matchesPrice;
    });

    this.allProductsData = this.sortProducts(filteredProducts);
    this.singlePageProducts = this.allProductsData.slice(0, this.pageSize);
  }

  isInSelectedPriceRange(item: any) {
    const price = item.afterDiscountPrice > 0 ? item.afterDiscountPrice : item.price;

    switch (this.selectedPriceFilter) {
      case 'under100':
        return price < 100;
      case '100to499':
        return price >= 100 && price <= 499;
      case '500to999':
        return price >= 500 && price <= 999;
      case '1000plus':
        return price >= 1000;
      default:
        return true;
    }
  }

  // On Change of Page
  onChangePage(pageOfItems: Array<any>) {
    this.singlePageProducts = pageOfItems;

    if (this.allProductsData.length > this.pageSize) {
      window.scroll(0, 0);
    }
  }
}
