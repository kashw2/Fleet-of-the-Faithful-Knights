import {None, Option, Some} from "funfix-core";
import {JsonBuilder, JsonSerializer, parseString} from "../src";
import {describe, test} from "vitest";

class TestUser {

  constructor(
    private id: Option<string> = None,
    private name: Option<string> = None,
  ) {
  }

  public getId(): Option<string> {
    return this.id;
  }

  public getName(): Option<string> {
    return this.name;
  }

}

class TestUserJsonSerializer extends JsonSerializer<TestUser> {

  static instance: TestUserJsonSerializer = new TestUserJsonSerializer();

  fromJson(json: any): TestUser {
    return new TestUser(
      parseString(json['id']),
      parseString(json['name'])
    );
  }

  toJson(value: TestUser, builder: JsonBuilder): object {
    return builder.addOptional(value.getId(), 'id')
      .addOptional(value.getName(), 'name')
      .build();
  }

}

const testUserObject = {test_user: {id: 'hello', name: 'world'}};

describe('JsonSerializer', () => {
  test('JsonSerializer should convert from obj to type', t => {
    const result = TestUserJsonSerializer.instance.fromJson(testUserObject['test_user']);
    t.expect(result).toEqual(new TestUser(Some('hello'), Some('world')));
  });

  test('JsonSerializer should convert from type to object', t => {
    const result = TestUserJsonSerializer.instance.toJson(new TestUser(Some('hello'), Some('world')), new JsonBuilder());
    t.expect(result).toEqual(testUserObject['test_user']);
  });

  test('JsonSerializer should convert from type to object (impl)', t => {
    const result = TestUserJsonSerializer.instance.toJsonImpl(new TestUser(Some('hello'), Some('world')));
    t.expect(result).toEqual(testUserObject['test_user']);
  });

  test('JsonSerializer should convert from array to array of type', t => {
    const result = TestUserJsonSerializer.instance.fromJsonArray([testUserObject['test_user'], testUserObject['test_user']]).toArray();
    t.expect(result).toEqual([new TestUser(Some('hello'), Some('world')), new TestUser(Some('hello'), Some('world'))]);
  });

  test('JsonSerializer should convert from list of type array', t => {
    const result = TestUserJsonSerializer.instance.toJsonArray([new TestUser(Some('hello'), Some('world')), new TestUser(Some('hello'), Some('world'))]);
    t.expect(result).toEqual([{id: 'hello', name: 'world'}, {id: 'hello', name: 'world'}]);
  });

  test('JsonSerializer should convert from type to json string', t => {
    const result = TestUserJsonSerializer.instance.toJsonString(TestUserJsonSerializer.instance.fromJson(testUserObject['test_user']));
    t.expect(result).toEqual('{"id":"hello","name":"world"}');
  });

  test('JsonSerializer should convert from type to json string array', t => {
    const result = TestUserJsonSerializer.instance.toJsonStringArray([new TestUser(Some('hello'), Some('world')), new TestUser(Some('hello'), Some('world'))]).replace(/(\r\n|\n|\r)/gm, "");
    t.expect(result).toEqual('[  {    "id": "hello",    "name": "world"  },  {    "id": "hello",    "name": "world"  }]');
  });

  test('JsonSerializer should convert from object string to type', t => {
    const result = TestUserJsonSerializer.instance.fromJsonString(TestUserJsonSerializer.instance.toJsonString(new TestUser(Some('hello'), Some('world'))));
    t.expect(result).toEqual(Some(new TestUser(Some('hello'), Some('world'))));
  });

  test('JsonSerializer should convert from non array to empty list', t => {
    t.expect(TestUserJsonSerializer.instance.fromJsonArray({} as any).size).toBe(0);
    t.expect(TestUserJsonSerializer.instance.fromJsonArray('abc' as any).size).toBe(0);
  });

  test('JsonSerializer should skip null array elements', t => {
    const result = TestUserJsonSerializer.instance.fromJsonArray([null, testUserObject['test_user']] as any);
    t.expect(result.toArray()).toEqual([new TestUser(Some('hello'), Some('world'))]);
  });

  test('JsonSerializer should not convert from an empty string', t => {
    t.expect(TestUserJsonSerializer.instance.fromJsonString('').isEmpty()).toBe(true);
  });

  test('JsonSerializer should not convert from a malformed json string', t => {
    t.expect(TestUserJsonSerializer.instance.fromJsonString('{bad').isEmpty()).toBe(true);
  });

  test('JsonSerializer should not convert from a null json string', t => {
    t.expect(TestUserJsonSerializer.instance.fromJsonString('null').isEmpty()).toBe(true);
  });

  test('JsonSerializer should propagate fromJson errors from fromJsonString', t => {
    class ThrowingJsonSerializer extends TestUserJsonSerializer {
      fromJson(json: any): TestUser {
        throw new Error('boom');
      }
    }

    t.expect(() => new ThrowingJsonSerializer().fromJsonString('{}')).toThrow('boom');
  });

  test('JsonSerializer should convert from an object (impl)', t => {
    const result = TestUserJsonSerializer.instance.fromJsonImpl(testUserObject['test_user']);
    t.expect(result).toEqual(Some(new TestUser(Some('hello'), Some('world'))));
  });

  test('JsonSerializer should not convert from a non object (impl)', t => {
    [null, undefined, 'abc', 1, []].forEach(v => {
      t.expect(TestUserJsonSerializer.instance.fromJsonImpl(v).isEmpty()).toBe(true);
    });
  });

  test('JsonSerializer should skip non object array elements', t => {
    const result = TestUserJsonSerializer.instance.fromJsonArray(['abc', testUserObject['test_user']]);
    t.expect(result.toArray()).toEqual([new TestUser(Some('hello'), Some('world'))]);
  });
});
