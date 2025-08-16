export interface IJWTPayload {
  sub: number;
  username: string;
  iat: number;
  exp: number;
}

export interface INabilOrder {
  TKKPG: {
    Response: {
      Operation: string;
      Status: string;
      Order: {
        OrderID: string;
        SessionID: string;
        URL: string;
      };
    };
  };
}

export interface ILoggedInUser {
  id: number;
  uuid: string;
  name: string;
  email: string;
  username: string;
  gender: string;
  phone: string;
  roleId: number;
  role: string;
  extras: any;
  perms: string[];
}
