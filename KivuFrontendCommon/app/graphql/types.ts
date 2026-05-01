export interface GraphQLResponse<T> {
  data: T;
  errors?: Array<{
    message: string;
    extensions?: { errorCode?: string; classification?: string };
  }>;
}
