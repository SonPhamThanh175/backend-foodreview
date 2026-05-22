#!/bin/bash
cd "$(dirname "$0")"
yarn add @nestjs/jwt @nestjs/passport passport passport-jwt passport-local bcryptjs
yarn add -D @types/passport-jwt @types/passport-local @types/bcryptjs
