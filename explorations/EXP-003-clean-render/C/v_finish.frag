#version 430
in vec2 uv;
out vec4 color;
uniform sampler2D plate;
void main(){
 vec2 p=uv-.5;
 vec2 d=p*dot(p,p)*.0038;
 vec3 col=vec3(texture(plate,uv+d).r,texture(plate,uv).g,texture(plate,uv-d).b);
 for(float i=2.;i<=7.;i++)col+=.037*textureLod(plate,uv,i).rgb;
 col*=vec3(.70,.678,.658)-1.28*dot(p,p);
 col=clamp((col*(2.51*col+.03))/(col*(2.43*col+.59)+.14),0.,1.);
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
 color=vec4(pow(col,vec3(.465))+.019*grain,1);
}
