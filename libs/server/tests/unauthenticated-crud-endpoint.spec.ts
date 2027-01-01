import {UnauthenticatedCrudEndpoint} from "../src";
import express, {Request, Router} from "express";
import {AddressInfo} from "net";
import {Future} from "funfix";
import {describe, expect, test} from "vitest";

class TestEndpoint extends UnauthenticatedCrudEndpoint {

  constructor(readonly endpoint: string) {
    super(endpoint);
  }

  mount(router: Router): void {
    /**
     * Only needed otherwise Ava will report that router is unused.
     */
    router.arguments;
  }

}

class WorkingEndpoint extends UnauthenticatedCrudEndpoint {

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

describe('UnauthenticatedCrudEndpoint', () => {
  test('UnauthenticatedCrudEndpoint should create endpoint', t => {
    const endpoint = new TestEndpoint('test');
    t.expect(endpoint.getEndpointName()).toEqual('test');
  });

  test.each([
    ['POST', 'create'],
    ['GET', 'read'],
    ['PUT', 'update'],
    ['DELETE', 'delete'],
  ])('UnauthenticatedCrudEndpoint should respond to %s', async (method, expected) => {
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
