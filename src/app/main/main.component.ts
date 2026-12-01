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
  pageSize = 12;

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

      return 0;
    });
  }

  onSearchChange(value: string) {
    this.searchText = value;
    this.applyFilters();
  }

  clearFilters() {
    this.searchText = '';
    this.applyFilters();
  }

  applyFilters() {
    const searchValue = this.searchText.trim().toLowerCase();

    const filteredProducts = this.featuredData.filter((item: any) => {
      const name = (item.productName || '').toLowerCase();
      const description = (item.productDesc || '').toLowerCase();
      const matchesSearch = !searchValue || name.indexOf(searchValue) !== -1 || description.indexOf(searchValue) !== -1;
      return matchesSearch;
    });

    this.allProductsData = this.sortProducts(filteredProducts);
    this.singlePageProducts = this.allProductsData.slice(0, this.pageSize);
  }

  // On Change of Page
  onChangePage(pageOfItems: Array<any>) {
    this.singlePageProducts = pageOfItems;

    if (this.allProductsData.length > this.pageSize) {
      window.scroll(0, 0);
    }
  }
}
