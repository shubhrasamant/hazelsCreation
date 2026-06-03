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
  allProductsData: any;
  singlePageProducts = [];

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
      this.singlePageProducts = this.allProductsData.slice(0, 9);

      this.sharedService.setFeaturedProducts(this.featuredData);
    }, error => {
      console.log("Came in to error", error);
    });

    this.sharedService.categorySubject.subscribe(category => {
      if (category === 'featured') {
        this.allProductsData = this.featuredData;
      } else {
        this.singlePageProducts = [];

        this.allProductsData = this.featuredData.filter((item: any) => {
          if (item.category.split(',').indexOf(category) !== -1) {
            return item;
          }
        });

        // Apply sorting after filtering also
        this.allProductsData = this.sortProducts(this.allProductsData);
      }

      this.singlePageProducts = this.allProductsData.slice(0, 9);
    });
  }

  // Sorting logic
  sortProducts(products: any[]) {
    return products.sort((a, b) => {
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

  // On Change of Page
  onChangePage(pageOfItems: Array<any>) {
    this.singlePageProducts = pageOfItems;
    window.scroll(0, 0);
  }
}