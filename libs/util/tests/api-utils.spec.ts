import {Request} from "express";
import {Left, Right} from "funfix-core";
import {describe, test} from "vitest";
import {ApiUtils, JsonBuilder, JsonSerializer} from "../src";

class NameJsonSerializer extends JsonSerializer<string> {

  static instance: NameJsonSerializer = new NameJsonSerializer();

  fromJson(json: any): string {
    return json['name'];
  }

  toJson(value: string, builder: JsonBuilder): object {
    return builder.add(value, 'name').build();
  }

}

function requestWithBody(body: unknown): Request {
  return {body} as Request;
}

describe('ApiUtils', () => {
  test('parseBodyParamSerialized should succeed with an object', t => {
    const result = ApiUtils.parseBodyParamSerialized(requestWithBody({user: {name: 'world'}}), 'user', NameJsonSerializer.instance);
    t.expect(result).toEqual(Right('world'));
  });

  test('parseBodyParamSerialized should fail with a non object', t => {
    const result = ApiUtils.parseBodyParamSerialized(requestWithBody({user: 'abc'}), 'user', NameJsonSerializer.instance);
    t.expect(result).toEqual(Left('Unable to parse body param user'));
  });

  test('parseBodyParamSerialized should fail without a body', t => {
    const result = ApiUtils.parseBodyParamSerialized(requestWithBody(undefined), 'user', NameJsonSerializer.instance);
    t.expect(result).toEqual(Left('Unable to parse body param user'));
  });

  test('parseBodyParamSerializedList should succeed with an empty array', t => {
    const result = ApiUtils.parseBodyParamSerializedList(requestWithBody({users: []}), 'users', NameJsonSerializer.instance);
    t.expect(result.get().size).toBe(0);
  });

  test('parseBodyParamSerializedList should fail with a missing param', t => {
    const result = ApiUtils.parseBodyParamSerializedList(requestWithBody({}), 'users', NameJsonSerializer.instance);
    t.expect(result).toEqual(Left('Unable to parse body param users'));
  });

  test('parseBodyParamSerializedList should fail without a body', t => {
    const result = ApiUtils.parseBodyParamSerializedList(requestWithBody(undefined), 'users', NameJsonSerializer.instance);
    t.expect(result).toEqual(Left('Unable to parse body param users'));
  });

  test('parseBodyParamSerializedList should fail with an invalid element', t => {
    const result = ApiUtils.parseBodyParamSerializedList(requestWithBody({users: [{name: 'world'}, 'abc']}), 'users', NameJsonSerializer.instance);
    t.expect(result).toEqual(Left('Unable to parse body param users'));
  });
});
