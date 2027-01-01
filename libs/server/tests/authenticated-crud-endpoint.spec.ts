import {AuthenticatedCrudEndpoint} from "../src";
import express, {Request, Response, Router} from "express";
import {AddressInfo} from "net";
import {Future} from "funfix";
import {User} from "@kashw2/lib-ts";
import {describe, expect, test} from "vitest";

class TestEndpoint extends AuthenticatedCrudEndpoint {

  constructor(readonly endpoint: string) {
    super(endpoint);
  }

  doesRequireAuthentication(req: Request): boolean {
    /**
     * Only needed otherwise Ava will report that router is unused.
     */
    req.rawHeaders;
    return false;
  }

  hasPermission(req: Request, res: Response, user: User): boolean {
    /**
     * Only needed otherwise Ava will report that router is unused.
     */
    req.rawHeaders;
    res.statusCode;
    user.getId();
    return false;
  }

  mount(router: Router): void {
    /**
     * Only needed otherwise Ava will report that router is unused.
     */
    router.arguments;
    return;
  }

}

class WorkingEndpoint extends AuthenticatedCrudEndpoint {

  doesRequireAuthentication(req: Request): boolean {
    return false;
  }

  hasPermission(req: Request, res: Response, user: User): boolean {
    return true;
  }

  create(req: Request): Future<object> {
    return Future.pure({method: 'create'});
  }

  read(req: Request): Future<object> {
    return Future.pure({method: 'read'});
  }

  update(req: Request): Future<object> {
    return Future.pure({method: 'update'});
  }

  delete(req: Request): Future<object> {
    return Future.pure({method: 'delete'});
  }

}

describe('AuthenticatedCrudEndpoint', () => {
  test('AuthenticatedCrudEndpoint should create endpoint', t => {
    const endpoint = new TestEndpoint('test');
    t.expect(endpoint.getEndpointName()).toEqual('test');
  });

  test.each([
    ['POST', 'create'],
    ['GET', 'read'],
    ['PUT', 'update'],
    ['DELETE', 'delete'],
  ])('AuthenticatedCrudEndpoint should respond to %s', async (method, expected) => {
    const router = Router();
    new WorkingEndpoint('/test').mount(router);
    const server = express().use(router).listen(0, '127.0.0.1');
    try {
      await new Promise(resolve => server.once('listening', resolve));
      const response = await fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/test`, {method});
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({method: expected});
    } finally {
      server.close();
    }
  });
});
