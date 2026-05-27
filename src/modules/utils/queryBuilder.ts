import { Query } from "mongoose";
type TFilterQuery<T> = {
  [K in keyof T]?: any;
} & {
  $or?: TFilterQuery<T>[];
  $and?: TFilterQuery<T>[];
  [key: string]: any;
};

class QueryBuilder<T> {
  public modelQuery: Query<T[], T>;
  public query: Record<string, unknown>;

  constructor(modelQuery: Query<T[], T>, query: Record<string, unknown>) {
    this.modelQuery = modelQuery;
    this.query = query;
  }

  search(searchableFields: string[]) {
    const searchTerm = this.query?.searchTerm;
    if (searchTerm) {
      this.modelQuery = this.modelQuery.find({
        $or: searchableFields.map(
          (field) =>
          ({
            [field]: { $regex: searchTerm, $options: "i" },
          } as TFilterQuery<T>)
        ),
      } as TFilterQuery<T>);
    }

    return this;
  }

  
  filter() {
    const queryObj: any = { ...this.query };
    const excludeFields = ["searchTerm", "sort", "limit", "page", "fields"];

    excludeFields.forEach((el) => delete queryObj[el]);

    if (queryObj.minPrice || queryObj.maxPrice) {
      queryObj.monthlyRent = {};
      if (queryObj.minPrice) {
        queryObj.monthlyRent.$gte = Number(queryObj.minPrice);
      }
      if (queryObj.maxPrice) {
        queryObj.monthlyRent.$lte = Number(queryObj.maxPrice);
      }

      delete queryObj.minPrice;
      delete queryObj.maxPrice;
    }
    if (queryObj.bedroom) {
      queryObj.bedroom = Number(queryObj.bedroom);
    }

    this.modelQuery = this.modelQuery.find(queryObj as TFilterQuery<T>);

    return this;
  }

  sort() {
    const sort =
      (this.query?.sort as string)?.split(",")?.join(" ") || "-createdAt";
    this.modelQuery = this.modelQuery.sort(sort);
    return this;
  }

  paginate() {
    const page = Number(this.query?.page) || 1;
    const limit = Number(this.query?.limit) || 10;
    const skip = (page - 1) * limit;
    this.modelQuery = this.modelQuery.skip(skip).limit(limit);
    return this;
  }

  fields() {
    const fields =
      (this.query?.fields as string)?.split(",")?.join(" ") || "-__v";
    this.modelQuery = this.modelQuery.select(fields);
    return this;
  }

  async countTotal() {
    const totalQueries = this.modelQuery.getFilter();
    const total = await this.modelQuery.model.countDocuments(totalQueries);
    const page = Number(this.query?.page) || 1;
    const limit = Number(this.query?.limit) || 10;
    const totalPage = Math.ceil(total / limit);

    return {
      page,
      limit,
      total,
      totalPage,
    };
  }
}

export default QueryBuilder;